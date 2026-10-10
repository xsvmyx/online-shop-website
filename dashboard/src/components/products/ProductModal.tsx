import React, { useState, useEffect } from 'react'
import {
  X,
  UploadCloud,
  Trash2,
  Plus,
  Loader2,
  DollarSign,
  Package,
  FileText,
  Tag,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import { supabase, getProductImageUrl } from '../../lib/supabase'
import type { Product } from '../../types'

interface ProductModalProps {
  isOpen: boolean
  onClose: () => void
  productToEdit?: Product | null
  onProductSaved: () => void
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onProductSaved,
}) => {
  const isEditing = Boolean(productToEdit)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState<number | string>('')
  const [stock, setStock] = useState<number | string>('')
  const [images, setImages] = useState<string[]>([])
  const [manualImageUrl, setManualImageUrl] = useState('')

  const [uploadingImage, setUploadingImage] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name || '')
      setDescription(productToEdit.description || '')
      setPrice(productToEdit.price !== undefined ? productToEdit.price : '')
      setStock(productToEdit.stock !== undefined ? productToEdit.stock : '')
      setImages(productToEdit.images || [])
    } else {
      setName('')
      setDescription('')
      setPrice('')
      setStock('')
      setImages([])
    }
    setManualImageUrl('')
    setError(null)
    setSuccess(null)
  }, [productToEdit, isOpen])

  if (!isOpen) return null

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploadingImage(true)
    setError(null)

    try {
      const uploadedUrls: string[] = []
      // Use existing product ID or generate a temporary UUID folder
      const productId = productToEdit?.id || crypto.randomUUID()

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const cleanFileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
        const filePath = `${productId}/${cleanFileName}`

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
          })

        if (uploadError) {
          throw new Error(`Erreur lors de l'envoi de l'image : ${uploadError.message}`)
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from('product-images').getPublicUrl(filePath)

        uploadedUrls.push(publicUrl)
      }

      setImages((prev) => [...prev, ...uploadedUrls])
      setSuccess('Image(s) importée(s) avec succès dans Supabase Storage.')
    } catch (err: unknown) {
      setError((err as Error).message)
    } finally {
      setUploadingImage(false)
      // reset input
      e.target.value = ''
    }
  }

  const handleAddManualUrl = () => {
    if (!manualImageUrl.trim()) return
    setImages((prev) => [...prev, manualImageUrl.trim()])
    setManualImageUrl('')
  }

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Le nom du produit est requis.')
      return
    }

    const parsedPrice = parseFloat(String(price))
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Veuillez saisir un prix valide supérieur ou égal à 0.')
      return
    }

    const parsedStock = parseInt(String(stock), 10)
    if (isNaN(parsedStock) || parsedStock < 0) {
      setError('Veuillez saisir un stock valide.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        price: parsedPrice,
        stock: parsedStock,
        images: images,
      }

      if (isEditing && productToEdit) {
        const { error: updateError } = await supabase
          .from('products')
          .update(payload)
          .eq('id', productToEdit.id)

        if (updateError) throw updateError
      } else {
        const { error: insertError } = await supabase
          .from('products')
          .insert([payload])

        if (insertError) throw insertError
      }

      onProductSaved()
      onClose()
    } catch (err: unknown) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-white dark:bg-[#0e073c] border border-slate-200 dark:border-[#261b6e] rounded-3xl shadow-2xl overflow-hidden z-10 my-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#261b6e] bg-slate-50 dark:bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#f711a7]/10 dark:bg-[#f711a7]/20 border border-[#f711a7]/30 flex items-center justify-center text-[#f711a7]">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit']">
                {isEditing ? 'Modifier le Produit' : 'Ajouter un Nouveau Produit'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEditing ? 'Mettez à jour les informations en direct' : 'Créez une nouvelle fiche produit'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback Alerts */}
        <div className="px-5 pt-3">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-300 text-xs flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-xs flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Product Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Nom du Produit *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Tag className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-[#f711a7] focus:ring-1 focus:ring-[#f711a7]"
              />
            </div>
          </div>

          {/* Price & Stock in 2 cols */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Prix (DZD) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <DollarSign className="w-4 h-4" />
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="29.99"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-[#38b0e0] focus:ring-1 focus:ring-[#38b0e0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Quantité en Stock *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Package className="w-4 h-4" />
                </div>
                <input
                  type="number"
                  min="0"
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-[#38b0e0] focus:ring-1 focus:ring-[#38b0e0]"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <div className="relative">
              <div className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
                <FileText className="w-4 h-4" />
              </div>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description du produit, composition, taille..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-[#f711a7] focus:ring-1 focus:ring-[#f711a7]"
              />
            </div>
          </div>

          {/* Images Section */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Photos
            </label>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-slate-200 dark:border-[#261b6e] hover:border-[#f711a7]/60 rounded-2xl p-3 text-center transition-colors">
              <input
                type="file"
                id="file-upload"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                disabled={uploadingImage}
                className="hidden"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex items-center justify-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#38b0e0]/10 border border-[#38b0e0]/20 flex items-center justify-center text-[#38b0e0] shrink-0">
                  {uploadingImage ? (
                    <Loader2 className="w-5 h-5 animate-spin text-[#38b0e0]" />
                  ) : (
                    <UploadCloud className="w-5 h-5" />
                  )}
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {uploadingImage
                      ? 'Téléversement dans Supabase Storage...'
                      : 'Cliquez pour ajouter des photos'}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    PNG, JPG, WEBP jusqu'à 5MB
                  </p>
                </div>
              </label>
            </div>

            {/* Manual Image URL Input fallback */}
            <div className="flex gap-2">
              <input
                type="url"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Ou collez une URL d'image (https://...)"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#38b0e0]"
              />
              <button
                type="button"
                onClick={handleAddManualUrl}
                className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-white/20 transition-colors flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter
              </button>
            </div>

            {/* Images preview list */}
            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-2.5 pt-1">
                {images.map((imgUrl, index) => {
                  const previewSrc = getProductImageUrl(imgUrl) || imgUrl
                  return (
                    <div
                      key={index}
                      className="relative group rounded-xl overflow-hidden aspect-square border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5"
                    >
                      <img
                        src={previewSrc}
                        alt={`Aperçu ${index + 1}`}
                        onError={(e) => {
                          e.currentTarget.src = '/image.png'
                        }}
                        className="w-full h-full object-cover"
                      />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1 right-1 p-1 rounded-lg bg-red-600/80 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                      title="Supprimer cette image"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-1 left-1 px-1 py-0.2 rounded text-[8px] font-bold bg-[#f711a7] text-white">
                        Principale
                      </span>
                    )}
                  </div>
                )})}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="pt-3 border-t border-slate-200 dark:border-[#261b6e] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#f711a7] to-[#d60e90] text-white text-xs font-semibold shadow-md shadow-[#f711a7]/25 hover:shadow-[#f711a7]/40 active:scale-[0.98] transition-all flex items-center gap-2 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <span>{isEditing ? 'Enregistrer les modifications' : 'Créer le produit'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
