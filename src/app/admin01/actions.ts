'use server';

import cloudinary from '@/lib/cloudinary';
import { supabaseAdmin as supabase } from '@/lib/supabase-admin';
import { Product, Category } from '@/types';
import { revalidatePath } from 'next/cache';
import { slugify } from '@/lib/utils';

/**
 * Creates a new category
 */
export async function createCategory(category: Omit<Category, 'id' | 'created_at'>) {
  try {
    const { data, error } = await supabase
      .from('sarcarnico_categories')
      .insert([{
        ...category,
        slug: slugify(category.name),
      }])
      .select();

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/catalogo');
    revalidatePath('/admin01');
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Error al crear la categoría' };
  }
}

/**
 * Updates an existing category
 */
export async function updateCategory(id: string, updates: Partial<Category>) {
  try {
    const finalUpdates = { ...updates };
    if (updates.name) {
      finalUpdates.slug = slugify(updates.name);
    }

    const { data, error } = await supabase
      .from('sarcarnico_categories')
      .update(finalUpdates)
      .eq('id', id)
      .select();

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/catalogo');
    revalidatePath('/admin01');
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Error al actualizar la categoría' };
  }
}

/**
 * Deletes a category
 */
export async function deleteCategory(id: string) {
  try {
    const { error } = await supabase
      .from('sarcarnico_categories')
      .delete()
      .eq('id', id);

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/catalogo');
    revalidatePath('/admin01');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Error al eliminar la categoría' };
  }
}

/**
 * Creates a new product
 */
export async function createProduct(product: Omit<Product, 'id' | 'slug' | 'created_at' | 'updated_at'>) {
  try {
    const { data, error } = await supabase
      .from('sarcarnico_products')
      .insert([{
        ...product,
        slug: slugify(product.name),
      }])
      .select();

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/catalogo');
    revalidatePath('/admin01');
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Error al crear el producto' };
  }
}

/**
 * Updates an existing product
 */
export async function updateProduct(id: string, updates: Partial<Product>) {
  try {
    const finalUpdates = { ...updates };
    if (updates.name) {
      finalUpdates.slug = slugify(updates.name);
    }

    const { data, error } = await supabase
      .from('sarcarnico_products')
      .update(finalUpdates)
      .eq('id', id)
      .select();

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/catalogo');
    revalidatePath('/admin01');
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Error al actualizar el producto' };
  }
}

/**
 * Deletes a product
 */
export async function deleteProduct(id: string) {
  try {
    const { error } = await supabase
      .from('sarcarnico_products')
      .delete()
      .eq('id', id);

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/catalogo');
    revalidatePath('/admin01');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Error al eliminar el producto' };
  }
}

/**
 * Uploads an image to Cloudinary in a specific folder
 */
export async function uploadImage(formData: FormData, folder: string): Promise<{ success: boolean; public_id?: string; error?: string }> {
  try {
    const file = formData.get('file') as File;
    if (!file) throw new Error('No se proporcionó ningún archivo');

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    return new Promise<{ success: boolean; public_id?: string; error?: string }>((resolve) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `${process.env.CLOUDINARY_FOLDER || 'sarcarnico'}/${slugify(folder)}`,
          resource_type: 'image',
        },
        (error: any, result: any) => {
          if (error) {
            console.error('Error al subir a Cloudinary:', error);
            resolve({ success: false, error: 'La carga falló' });
          } else {
            // Return public_id or full secure URL. Return public_id so helper can format dynamic sizes!
            resolve({ success: true, public_id: result?.public_id || result?.secure_url });
          }
        }
      );
      uploadStream.end(buffer);
    });
  } catch (error: any) {
    return { success: false, error: error?.message || 'Error en el proceso de subida' };
  }
}
