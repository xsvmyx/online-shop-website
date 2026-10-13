import React, { useState } from 'react'
import { X, User, Phone, MapPin, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { CartItem } from '../types'

interface Props {
  isOpen: boolean
  onClose: () => void
  cart: CartItem[]
  total: number
  onSuccess: () => void
}

interface FormState {
  name: string
  phone: string
  address: string
}

type Step = 'form' | 'loading' | 'success' | 'error'

export const CheckoutModal: React.FC<Props> = ({ isOpen, onClose, cart, total, onSuccess }) => {
  const [form, setForm] = useState<FormState>({ name: '', phone: '', address: '' })
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [step, setStep] = useState<Step>('form')
  const [errorMsg, setErrorMsg] = useState('')

  if (!isOpen) return null

  const validate = (): boolean => {
    const errs: Partial<FormState> = {}
    if (!form.name.trim() || form.name.trim().length < 3) errs.name = 'Nom invalide (min. 3 caractères)'
    if (!/^(0|\+213)[5-7][0-9]{8}$/.test(form.phone.trim())) errs.phone = 'Numéro invalide (ex: 0661234567)'
    if (!form.address.trim() || form.address.trim().length < 10) errs.address = 'Adresse trop courte'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return

    setStep('loading')
    try {
      const orderId = crypto.randomUUID()
      const { error: orderErr } = await supabase.from('orders').insert({
        id: orderId,
        customer_name: form.name.trim(),
        customer_phone: form.phone.trim(),
        customer_address: form.address.trim(),
        total_amount: total,
        status: 'pending',
      })
      if (orderErr) throw orderErr

      const items = cart.map(item => ({
        order_id: orderId,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.price,
      }))

      const { error: itemsErr } = await supabase.from('order_items').insert(items)
      if (itemsErr) throw itemsErr

      setStep('success')
      setTimeout(() => {
        setStep('form')
        setForm({ name: '', phone: '', address: '' })
        onSuccess()
      }, 2500)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      setErrorMsg(msg.includes('spam') || msg.includes('cooldown')
        ? 'Une commande a déjà été passée avec ce numéro récemment. Réessayez dans quelques minutes.'
        : 'Une erreur s\'est produite. Veuillez réessayer.')
      setStep('error')
    }
  }

  const field = (
    key: keyof FormState,
    label: string,
    icon: React.ReactNode,
    placeholder: string,
    type = 'text'
  ) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
        {icon} {label}
      </label>
      {key === 'address' ? (
        <textarea
          className="input"
          rows={3}
          placeholder={placeholder}
          value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          style={{ resize: 'none', lineHeight: 1.5 }}
        />
      ) : (
        <input
          className="input"
          type={type}
          placeholder={placeholder}
          value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        />
      )}
      {errors[key] && (
        <span style={{ fontSize: 11, color: '#f55', display: 'flex', alignItems: 'center', gap: 4 }}>
          <AlertCircle size={11} /> {errors[key]}
        </span>
      )}
    </div>
  )

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(7,2,39,0.85)', backdropFilter: 'blur(8px)',
    }}
    onClick={e => e.target === e.currentTarget && step !== 'loading' && onClose()}
    >
      <div className="card" style={{
        width: '100%', maxWidth: 440,
        margin: '0 16px',
        overflow: 'hidden',
        animation: 'fadeUp 0.3s ease',
      }}>
        {/* Header */}
        <div style={{
          padding: '18px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>
            Finaliser la commande
          </div>
          {step !== 'loading' && (
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <X size={18} />
            </button>
          )}
        </div>

        {/* Content */}
        <div style={{ padding: '20px' }}>
          {step === 'success' ? (
            <div style={{ textAlign: 'center', padding: '24px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <CheckCircle2 size={56} color="var(--cyan)" style={{ animation: 'pulse-pink 1s ease' }} />
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>Commande confirmée !</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 280 }}>
                Votre commande a bien été enregistrée. Nous vous contacterons au <strong style={{ color: 'var(--cyan)' }}>{form.phone}</strong> pour confirmer la livraison.
              </div>
            </div>
          ) : step === 'loading' ? (
            <div style={{ textAlign: 'center', padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <Loader2 size={36} color="var(--pink)" style={{ animation: 'spin 1s linear infinite' }} />
              <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Enregistrement de votre commande…</div>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : step === 'error' ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <AlertCircle size={48} color="#f55" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: 14, color: '#f55', marginBottom: 16 }}>{errorMsg}</div>
              <button className="btn btn-ghost" onClick={() => setStep('form')}>
                Réessayer
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Order summary */}
              <div style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 2, padding: '12px 14px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {cart.reduce((s, i) => s + i.quantity, 0)} article{cart.reduce((s, i) => s + i.quantity, 0) > 1 ? 's' : ''}
                </div>
                <div>
                  <span style={{ fontSize: 20, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--pink)' }}>
                    {total.toLocaleString('fr-DZ')}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>DZD</span>
                </div>
              </div>

              <div className="glow-divider" />

              {field('name', 'Nom complet', <User size={12} />, 'Prénom et Nom')}
              {field('phone', 'Téléphone', <Phone size={12} />, '0661234567')}
              {field('address', 'Adresse de livraison', <MapPin size={12} />, 'Numéro, Rue, Quartier, Wilaya')}

              <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                💳 Paiement à la livraison · Livraison sous 24–72h
              </div>

              <button
                className="btn btn-pink"
                style={{ width: '100%', justifyContent: 'center', fontSize: 14, padding: '12px' }}
                onClick={handleSubmit}
              >
                Confirmer la commande
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
