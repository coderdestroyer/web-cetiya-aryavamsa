'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import type { Database, ContentStatus } from '@/types/database'

type EventRow = Database['public']['Tables']['events']['Row']
type PostRow = Database['public']['Tables']['posts']['Row']
type GalleryRow = Database['public']['Tables']['galleries']['Row']
type GalleryImageRow = Database['public']['Tables']['gallery_images']['Row']

/**
 * Enforces that only MUDA_MUDI and ADMIN can perform content management actions
 */
export async function requireContentManager() {
  const authData = await getCurrentUserWithProfile()
  if (!authData || (authData.profile.role !== 'MUDA_MUDI' && authData.profile.role !== 'ADMIN')) {
    throw new Error('Akses ditolak: Anda tidak memiliki izin untuk mengelola konten Cetiya (Role MUDA_MUDI atau ADMIN diperlukan).')
  }
  return authData
}

/**
 * Generate URL-friendly slug
 */
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// ==============================================================================
// 1. OVERVIEW STATS
// ==============================================================================

export async function getContentOverviewStats() {
  await requireContentManager()
  const supabase = await createClient()

  const [eventsRes, postsRes, galleriesRes, imagesRes] = await Promise.all([
    supabase.from('events').select('status'),
    supabase.from('posts').select('status, category'),
    supabase.from('galleries').select('id'),
    supabase.from('gallery_images').select('id', { count: 'exact', head: true }),
  ])

  const events = eventsRes.data || []
  const posts = postsRes.data || []
  const galleries = galleriesRes.data || []
  const totalPhotos = imagesRes.count || 0

  return {
    events: {
      total: events.length,
      published: events.filter((e) => e.status === 'PUBLISHED').length,
      draft: events.filter((e) => e.status === 'DRAFT').length,
      archived: events.filter((e) => e.status === 'ARCHIVED').length,
    },
    posts: {
      total: posts.length,
      published: posts.filter((p) => p.status === 'PUBLISHED').length,
      draft: posts.filter((p) => p.status === 'DRAFT').length,
      berita: posts.filter((p) => p.category === 'BERITA').length,
      pengumuman: posts.filter((p) => p.category === 'PENGUMUMAN').length,
    },
    galleries: {
      total: galleries.length,
      totalPhotos,
    },
  }
}

// ==============================================================================
// 2. KEGIATAN / EVENTS CRUD
// ==============================================================================

export async function getContentEventsList(): Promise<EventRow[]> {
  await requireContentManager()
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('start_date', { ascending: false })

  if (error) {
    throw new Error('Gagal mengambil daftar kegiatan: ' + error.message)
  }

  return data || []
}

export async function getActiveCampaignsList(): Promise<Array<{ id: string; title: string }>> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('donation_campaigns')
    .select('id, title')
    .eq('is_active', true)
    .order('title', { ascending: true })

  if (error || !data) {
    return []
  }

  return data
}

export async function saveEventAction(formData: FormData) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  const id = formData.get('id') as string | null
  const title = (formData.get('title') as string)?.trim()
  const shortDescription = (formData.get('short_description') as string)?.trim() || null
  const description = (formData.get('description') as string)?.trim() || null
  const location = (formData.get('location') as string)?.trim() || 'Dhammasala Cetiya Aryavamsa'
  const timeText = (formData.get('time_text') as string)?.trim() || null
  const startDateStr = formData.get('start_date') as string
  const endDateStr = (formData.get('end_date') as string) || null
  const status = (formData.get('status') as ContentStatus) || 'DRAFT'
  const campaignId = (formData.get('campaign_id') as string)?.trim() || null
  const imageFile = formData.get('cover_image') as File | null
  const existingImageUrl = (formData.get('existing_cover_url') as string) || null

  if (!title) {
    return { success: false, message: 'Judul kegiatan wajib diisi.' }
  }

  if (!startDateStr) {
    return { success: false, message: 'Tanggal mulai kegiatan wajib ditentukan.' }
  }

  let coverImageUrl = existingImageUrl

  // Upload image to Supabase Storage if provided
  if (imageFile && imageFile.size > 0) {
    try {
      if (!imageFile.type.startsWith('image/')) {
        return { success: false, message: 'File cover kegiatan harus berupa gambar (JPG, PNG, WebP).' }
      }
      if (imageFile.size > 5 * 1024 * 1024) {
        return { success: false, message: 'Ukuran gambar maksimal 5MB.' }
      }

      const fileExt = imageFile.name.split('.').pop() || 'jpg'
      const fileName = `events/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('content-media')
        .upload(fileName, imageFile, { contentType: imageFile.type, upsert: false })

      if (uploadError) {
        console.warn('Storage upload error, falling back to base64:', uploadError.message)
        const arrayBuffer = await imageFile.arrayBuffer()
        const base64 = Buffer.from(arrayBuffer).toString('base64')
        coverImageUrl = `data:${imageFile.type};base64,${base64}`
      } else if (uploadData?.path) {
        const { data: publicUrlData } = supabase.storage
          .from('content-media')
          .getPublicUrl(uploadData.path)
        coverImageUrl = publicUrlData.publicUrl
      }
    } catch (uploadErr) {
      console.error('Upload exception:', uploadErr)
      return { success: false, message: 'Gagal mengunggah gambar cover kegiatan.' }
    }
  }

  const baseSlug = generateSlug(title) || 'kegiatan-cetiya'

  if (id) {
    // UPDATE
    const { data: updated, error } = await supabase
      .from('events')
      .update({
        title,
        short_description: shortDescription,
        description,
        location,
        time_text: timeText,
        start_date: new Date(startDateStr).toISOString(),
        end_date: endDateStr ? new Date(endDateStr).toISOString() : null,
        status,
        campaign_id: campaignId || null,
        cover_image_url: coverImageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal memperbarui kegiatan: ' + error.message }
    }

    // Record audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'UPDATE_EVENT',
      resource_type: 'events',
      resource_id: id,
      metadata: {
        title,
        status,
        location,
        start_date: startDateStr,
        has_cover: Boolean(coverImageUrl),
      },
    })

    revalidatePath('/dashboard/konten')
    revalidatePath('/dashboard/konten/kegiatan')
    revalidatePath('/kegiatan')
    revalidatePath('/')
    return { success: true, message: `Kegiatan "${title}" berhasil diperbarui.`, event: updated }
  } else {
    // CREATE: Ensure unique slug
    let finalSlug = baseSlug
    const { data: existingSlug } = await supabase
      .from('events')
      .select('id')
      .eq('slug', finalSlug)
      .maybeSingle()

    if (existingSlug) {
      finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`
    }

    const { data: created, error } = await supabase
      .from('events')
      .insert({
        title,
        slug: finalSlug,
        short_description: shortDescription,
        description,
        location,
        time_text: timeText,
        start_date: new Date(startDateStr).toISOString(),
        end_date: endDateStr ? new Date(endDateStr).toISOString() : null,
        status,
        campaign_id: campaignId || null,
        cover_image_url: coverImageUrl,
        author_id: user.id,
      })
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal menambahkan kegiatan: ' + error.message }
    }

    // Record audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CREATE_EVENT',
      resource_type: 'events',
      resource_id: created.id,
      metadata: {
        title,
        slug: finalSlug,
        status,
        location,
        start_date: startDateStr,
        has_cover: Boolean(coverImageUrl),
      },
    })

    revalidatePath('/dashboard/konten')
    revalidatePath('/dashboard/konten/kegiatan')
    revalidatePath('/kegiatan')
    revalidatePath('/')
    return { success: true, message: `Kegiatan "${title}" berhasil ditambahkan.`, event: created }
  }
}

export async function toggleEventStatusAction(id: string, newStatus: ContentStatus) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  // Get previous event data for audit log
  const { data: existingEvent } = await supabase
    .from('events')
    .select('title, status')
    .eq('id', id)
    .maybeSingle()

  const { error } = await supabase
    .from('events')
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    return { success: false, message: 'Gagal mengubah status kegiatan: ' + error.message }
  }

  const actionName =
    newStatus === 'PUBLISHED'
      ? 'PUBLISH_EVENT'
      : newStatus === 'ARCHIVED'
      ? 'ARCHIVE_EVENT'
      : 'UNPUBLISH_EVENT'

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: actionName,
    resource_type: 'events',
    resource_id: id,
    metadata: {
      title: existingEvent?.title,
      previous_status: existingEvent?.status,
      new_status: newStatus,
    },
  })

  revalidatePath('/dashboard/konten')
  revalidatePath('/dashboard/konten/kegiatan')
  revalidatePath('/kegiatan')
  revalidatePath('/')
  return { success: true, message: `Status kegiatan berhasil diubah menjadi ${newStatus}.` }
}

export async function deleteEventAction(id: string) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  // Get event title before delete
  const { data: existingEvent } = await supabase
    .from('events')
    .select('title, status')
    .eq('id', id)
    .maybeSingle()

  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id)

  if (error) {
    return { success: false, message: 'Gagal menghapus kegiatan: ' + error.message }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_EVENT',
    resource_type: 'events',
    resource_id: id,
    metadata: {
      title: existingEvent?.title,
      status: existingEvent?.status,
    },
  })

  revalidatePath('/dashboard/konten')
  revalidatePath('/dashboard/konten/kegiatan')
  revalidatePath('/kegiatan')
  revalidatePath('/')
  return { success: true, message: 'Kegiatan berhasil dihapus.' }
}

// ==============================================================================
// 3. BERITA & WARTA / POSTS CRUD
// ==============================================================================

export async function getContentPostsList(): Promise<PostRow[]> {
  await requireContentManager()
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error('Gagal mengambil daftar berita: ' + error.message)
  }

  return data || []
}

export async function savePostAction(formData: FormData) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  const id = formData.get('id') as string | null
  const title = (formData.get('title') as string)?.trim()
  const summary = (formData.get('summary') as string)?.trim() || null
  const content = (formData.get('content') as string)?.trim()
  const category = (formData.get('category') as string)?.trim() || 'BERITA'
  const status = (formData.get('status') as ContentStatus) || 'DRAFT'
  const imageFile = formData.get('cover_image') as File | null
  const existingImageUrl = (formData.get('existing_cover_url') as string) || null

  if (!title) {
    return { success: false, message: 'Judul berita atau pengumuman wajib diisi.' }
  }

  if (!content) {
    return { success: false, message: 'Isi lengkap konten berita wajib ditulis.' }
  }

  let coverImageUrl = existingImageUrl

  if (imageFile && imageFile.size > 0) {
    try {
      if (!imageFile.type.startsWith('image/')) {
        return { success: false, message: 'File cover berita harus berupa gambar (JPG, PNG, WebP).' }
      }
      if (imageFile.size > 5 * 1024 * 1024) {
        return { success: false, message: 'Ukuran gambar maksimal 5MB.' }
      }

      const fileExt = imageFile.name.split('.').pop() || 'jpg'
      const fileName = `posts/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('content-media')
        .upload(fileName, imageFile, { contentType: imageFile.type, upsert: false })

      if (uploadError) {
        console.warn('Storage upload error, fallback to base64:', uploadError.message)
        const arrayBuffer = await imageFile.arrayBuffer()
        const base64 = Buffer.from(arrayBuffer).toString('base64')
        coverImageUrl = `data:${imageFile.type};base64,${base64}`
      } else if (uploadData?.path) {
        const { data: publicUrlData } = supabase.storage
          .from('content-media')
          .getPublicUrl(uploadData.path)
        coverImageUrl = publicUrlData.publicUrl
      }
    } catch (uploadErr) {
      console.error('Upload exception:', uploadErr)
      return { success: false, message: 'Gagal mengunggah cover berita.' }
    }
  }

  const baseSlug = generateSlug(title) || 'berita-cetiya'

  if (id) {
    // UPDATE
    const publishedAt = status === 'PUBLISHED' ? new Date().toISOString() : null

    const { data: updated, error } = await supabase
      .from('posts')
      .update({
        title,
        summary,
        content,
        category,
        status,
        published_at: publishedAt,
        cover_image_url: coverImageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal memperbarui berita: ' + error.message }
    }

    // Record audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'UPDATE_POST',
      resource_type: 'posts',
      resource_id: id,
      metadata: {
        title,
        category,
        status,
        has_cover: Boolean(coverImageUrl),
      },
    })

    revalidatePath('/dashboard/konten')
    revalidatePath('/dashboard/konten/berita')
    revalidatePath('/berita')
    revalidatePath('/')
    return { success: true, message: `Berita "${title}" berhasil diperbarui.`, post: updated }
  } else {
    // CREATE
    let finalSlug = baseSlug
    const { data: existingSlug } = await supabase
      .from('posts')
      .select('id')
      .eq('slug', finalSlug)
      .maybeSingle()

    if (existingSlug) {
      finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`
    }

    const publishedAt = status === 'PUBLISHED' ? new Date().toISOString() : null

    const { data: created, error } = await supabase
      .from('posts')
      .insert({
        title,
        slug: finalSlug,
        summary,
        content,
        category,
        status,
        published_at: publishedAt,
        cover_image_url: coverImageUrl,
        author_id: user.id,
      })
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal menambahkan berita: ' + error.message }
    }

    // Record audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CREATE_POST',
      resource_type: 'posts',
      resource_id: created.id,
      metadata: {
        title,
        slug: finalSlug,
        category,
        status,
        has_cover: Boolean(coverImageUrl),
      },
    })

    revalidatePath('/dashboard/konten')
    revalidatePath('/dashboard/konten/berita')
    revalidatePath('/berita')
    revalidatePath('/')
    return { success: true, message: `Berita "${title}" berhasil diterbitkan.`, post: created }
  }
}

export async function togglePostStatusAction(id: string, newStatus: ContentStatus) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  // Get previous post data for audit log
  const { data: existingPost } = await supabase
    .from('posts')
    .select('title, status, category')
    .eq('id', id)
    .maybeSingle()

  const publishedAt = newStatus === 'PUBLISHED' ? new Date().toISOString() : null

  const { error } = await supabase
    .from('posts')
    .update({
      status: newStatus,
      published_at: publishedAt,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    return { success: false, message: 'Gagal mengubah status berita: ' + error.message }
  }

  const actionName =
    newStatus === 'PUBLISHED'
      ? 'PUBLISH_POST'
      : newStatus === 'ARCHIVED'
      ? 'ARCHIVE_POST'
      : 'UNPUBLISH_POST'

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: actionName,
    resource_type: 'posts',
    resource_id: id,
    metadata: {
      title: existingPost?.title,
      category: existingPost?.category,
      previous_status: existingPost?.status,
      new_status: newStatus,
    },
  })

  revalidatePath('/dashboard/konten')
  revalidatePath('/dashboard/konten/berita')
  revalidatePath('/berita')
  revalidatePath('/')
  return { success: true, message: `Status berita berhasil diubah menjadi ${newStatus}.` }
}

export async function deletePostAction(id: string) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  // Get post data before delete
  const { data: existingPost } = await supabase
    .from('posts')
    .select('title, category, status')
    .eq('id', id)
    .maybeSingle()

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id)

  if (error) {
    return { success: false, message: 'Gagal menghapus berita: ' + error.message }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_POST',
    resource_type: 'posts',
    resource_id: id,
    metadata: {
      title: existingPost?.title,
      category: existingPost?.category,
      status: existingPost?.status,
    },
  })

  revalidatePath('/dashboard/konten')
  revalidatePath('/dashboard/konten/berita')
  revalidatePath('/berita')
  revalidatePath('/')
  return { success: true, message: 'Berita berhasil dihapus.' }
}

// ==============================================================================
// 4. GALERI FOTO / GALLERIES CRUD
// ==============================================================================

export interface EnrichedGalleryRow extends GalleryRow {
  images_count?: number
  preview_images?: GalleryImageRow[]
}

export async function getContentGalleriesList(): Promise<EnrichedGalleryRow[]> {
  await requireContentManager()
  const supabase = await createClient()

  const { data: galleries, error } = await supabase
    .from('galleries')
    .select(`
      *,
      gallery_images (
        id,
        gallery_id,
        image_url,
        caption,
        display_order,
        created_at
      )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error('Gagal mengambil album galeri: ' + error.message)
  }

  return (galleries || []).map((g: any) => ({
    ...g,
    images_count: g.gallery_images?.length || 0,
    preview_images: g.gallery_images || [],
  }))
}

export async function saveGalleryAction(formData: FormData) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  const id = formData.get('id') as string | null
  const title = (formData.get('title') as string)?.trim()
  const description = (formData.get('description') as string)?.trim() || null
  const eventId = (formData.get('event_id') as string) || null
  const eventDate = (formData.get('event_date') as string) || null

  if (!title) {
    return { success: false, message: 'Judul album galeri wajib diisi.' }
  }

  const baseSlug = generateSlug(title) || 'album-galeri'

  if (id) {
    // UPDATE
    const { data: updated, error } = await supabase
      .from('galleries')
      .update({
        title,
        description,
        event_id: eventId || null,
        event_date: eventDate || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal memperbarui album: ' + error.message }
    }

    // Record audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'UPDATE_GALLERY',
      resource_type: 'galleries',
      resource_id: id,
      metadata: {
        title,
        event_date: eventDate,
        event_id: eventId,
      },
    })

    revalidatePath('/dashboard/konten')
    revalidatePath('/dashboard/konten/galeri')
    revalidatePath('/galeri')
    revalidatePath('/')
    return { success: true, message: `Album "${title}" berhasil diperbarui.`, gallery: updated }
  } else {
    // CREATE
    let finalSlug = baseSlug
    const { data: existingSlug } = await supabase
      .from('galleries')
      .select('id')
      .eq('slug', finalSlug)
      .maybeSingle()

    if (existingSlug) {
      finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`
    }

    const { data: created, error } = await supabase
      .from('galleries')
      .insert({
        title,
        slug: finalSlug,
        description,
        event_id: eventId || null,
        event_date: eventDate || null,
        created_by: user.id,
      })
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal membuat album galeri: ' + error.message }
    }

    // Record audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CREATE_GALLERY',
      resource_type: 'galleries',
      resource_id: created.id,
      metadata: {
        title,
        slug: finalSlug,
        event_date: eventDate,
        event_id: eventId,
      },
    })

    revalidatePath('/dashboard/konten')
    revalidatePath('/dashboard/konten/galeri')
    revalidatePath('/galeri')
    revalidatePath('/')
    return { success: true, message: `Album "${title}" berhasil dibuat.`, gallery: created }
  }
}

export async function uploadGalleryImageAction(galleryId: string, formData: FormData) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  // Get gallery title for audit log
  const { data: gallery } = await supabase
    .from('galleries')
    .select('title')
    .eq('id', galleryId)
    .maybeSingle()

  const imageFile = formData.get('image') as File | null
  const caption = (formData.get('caption') as string)?.trim() || null

  if (!imageFile || imageFile.size === 0) {
    return { success: false, message: 'Pilih file foto untuk diunggah.' }
  }

  if (!imageFile.type.startsWith('image/')) {
    return { success: false, message: 'File harus berformat gambar (JPG, PNG, WebP).' }
  }

  if (imageFile.size > 8 * 1024 * 1024) {
    return { success: false, message: 'Ukuran foto maksimal 8MB.' }
  }

  let imageUrl = ''

  try {
    const fileExt = imageFile.name.split('.').pop() || 'jpg'
    const fileName = `galleries/${galleryId}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('content-media')
      .upload(fileName, imageFile, { contentType: imageFile.type, upsert: false })

    if (uploadError) {
      console.warn('Storage upload error, fallback to base64:', uploadError.message)
      const arrayBuffer = await imageFile.arrayBuffer()
      const base64 = Buffer.from(arrayBuffer).toString('base64')
      imageUrl = `data:${imageFile.type};base64,${base64}`
    } else if (uploadData?.path) {
      const { data: publicUrlData } = supabase.storage
        .from('content-media')
        .getPublicUrl(uploadData.path)
      imageUrl = publicUrlData.publicUrl
    }
  } catch (uploadErr) {
    return { success: false, message: 'Gagal mengunggah foto ke penyimpanan.' }
  }

  const { data: inserted, error } = await supabase
    .from('gallery_images')
    .insert({
      gallery_id: galleryId,
      image_url: imageUrl,
      caption,
    })
    .select()
    .single()

  if (error) {
    return { success: false, message: 'Gagal menyimpan foto ke album: ' + error.message }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'UPLOAD_GALLERY_IMAGE',
    resource_type: 'gallery_images',
    resource_id: inserted.id,
    metadata: {
      gallery_id: galleryId,
      gallery_title: gallery?.title,
      caption,
      image_url: imageUrl,
    },
  })

  revalidatePath('/dashboard/konten')
  revalidatePath('/dashboard/konten/galeri')
  revalidatePath('/galeri')
  revalidatePath('/')
  return { success: true, message: 'Foto berhasil ditambahkan ke album.', image: inserted }
}

export async function deleteGalleryImageAction(imageId: string) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  // Get photo and gallery data before delete
  const { data: existingImage } = await supabase
    .from('gallery_images')
    .select('gallery_id, caption')
    .eq('id', imageId)
    .maybeSingle()

  const { error } = await supabase
    .from('gallery_images')
    .delete()
    .eq('id', imageId)

  if (error) {
    return { success: false, message: 'Gagal menghapus foto: ' + error.message }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_GALLERY_IMAGE',
    resource_type: 'gallery_images',
    resource_id: imageId,
    metadata: {
      gallery_id: existingImage?.gallery_id,
      caption: existingImage?.caption,
    },
  })

  revalidatePath('/dashboard/konten')
  revalidatePath('/dashboard/konten/galeri')
  return { success: true, message: 'Foto berhasil dihapus dari album.' }
}

export async function deleteGalleryAction(id: string) {
  const { user } = await requireContentManager()
  const supabase = await createClient()

  // Get gallery data before delete
  const { data: existingGallery } = await supabase
    .from('galleries')
    .select('title')
    .eq('id', id)
    .maybeSingle()

  const { error } = await supabase
    .from('galleries')
    .delete()
    .eq('id', id)

  if (error) {
    return { success: false, message: 'Gagal menghapus album: ' + error.message }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_GALLERY',
    resource_type: 'galleries',
    resource_id: id,
    metadata: {
      title: existingGallery?.title,
    },
  })

  revalidatePath('/dashboard/konten')
  revalidatePath('/dashboard/konten/galeri')
  revalidatePath('/galeri')
  revalidatePath('/')
  return { success: true, message: 'Album galeri dan seluruh foto di dalamnya berhasil dihapus.' }
}
