import React, { useState } from 'react'
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare, Clock } from 'lucide-react'

export const ContactView: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Simulate send
    setSent(true)
    setTimeout(() => setSent(false), 4000)
    setForm({ name: '', email: '', message: '' })
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '48px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '4px 14px',
            border: '1px solid rgba(56,176,224,0.4)',
            borderRadius: 2, marginBottom: 16,
            fontSize: 11, color: 'var(--cyan)',
            letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700,
          }}>
            <MessageSquare size={11} /> Support client
          </div>
          <h1 style={{ fontSize: 36, fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 12 }}>
            Nous contacter
          </h1>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Une question sur un produit, une commande en cours, ou vous avez besoin d'aide ? Notre équipe est là pour vous.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 32 }}>
          {/* Info cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              {
                icon: <Phone size={18} color="var(--pink)" />,
                title: 'Téléphone',
                value: '05 41 63 27 51',
                sub: 'Dim – Jeu, 9h – 20h',
              },
              {
                icon: <Mail size={18} color="var(--cyan)" />,
                title: 'Email',
                value: 'mahisamy04@gmail.com',
                sub: 'Réponse sous 24h',
              },
              {
                icon: <MapPin size={18} color="var(--pink)" />,
                title: 'Adresse',
                value: 'Alger, Algérie',
                sub: 'Livraison nationale',
              },
              {
                icon: <Clock size={18} color="var(--cyan)" />,
                title: 'Horaires',
                value: 'Dim – Jeu',
                sub: '9h00 – 20h00',
              },
            ].map((info, i) => (
              <div key={i} className="card" style={{ padding: '14px 16px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{
                  width: 36, height: 36, flexShrink: 0,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: 2,
                }}>
                  {info.icon}
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>{info.title}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 }}>{info.value}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{info.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="card" style={{ padding: '24px' }}>
            {sent ? (
              <div style={{ textAlign: 'center', padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <CheckCircle2 size={48} color="var(--cyan)" />
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>Message envoyé !</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Nous vous répondrons dans les plus brefs délais.</div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Votre nom
                  </label>
                  <input
                    className="input"
                    placeholder="Prénom et Nom"
                    required
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Email (optionnel)
                  </label>
                  <input
                    className="input"
                    type="email"
                    placeholder="votre@email.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Votre message
                  </label>
                  <textarea
                    className="input"
                    rows={5}
                    placeholder="Décrivez votre demande..."
                    required
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    style={{ resize: 'none' }}
                  />
                </div>
                <button type="submit" className="btn btn-pink" style={{ justifyContent: 'center', padding: '11px' }}>
                  <Send size={15} />
                  Envoyer le message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
