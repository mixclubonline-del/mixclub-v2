import { supabase } from './supabase'

// Authentication utilities
export const auth = {
  // Sign up with email and password
  async signUp(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    return { data, error }
  },

  // Sign in with email and password
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()
    return { user, error }
  },

  // Get current session
  async getCurrentSession() {
    const { data: { session }, error } = await supabase.auth.getSession()
    return { session, error }
  }
}

// Project utilities
export const projects = {
  // Create a new project
  async create(name: string, description?: string) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        name,
        description
      })
      .select()
      .single()

    return { data, error }
  },

  // Get all projects for current user
  async getAll() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    return { data, error }
  },

  // Get a specific project
  async getById(id: string) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single()

    return { data, error }
  },

  // Update a project
  async update(id: string, updates: { name?: string; description?: string }) {
    const { data, error } = await supabase
      .from('projects')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    return { data, error }
  },

  // Delete a project
  async delete(id: string) {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)

    return { error }
  }
}

// File storage utilities
export const storage = {
  // Upload an audio file
  async uploadAudio(file: File, projectId: string, fileName: string) {
    const { data, error } = await supabase.storage
      .from('audio-files')
      .upload(`${projectId}/${fileName}`, file)

    return { data, error }
  },

  // Get audio file URL
  async getAudioUrl(projectId: string, fileName: string) {
    const { data } = supabase.storage
      .from('audio-files')
      .getPublicUrl(`${projectId}/${fileName}`)

    return data.publicUrl
  },

  // Delete an audio file
  async deleteAudio(projectId: string, fileName: string) {
    const { error } = await supabase.storage
      .from('audio-files')
      .remove([`${projectId}/${fileName}`])

    return { error }
  },

  // List all audio files for a project
  async listAudioFiles(projectId: string) {
    const { data, error } = await supabase.storage
      .from('audio-files')
      .list(projectId)

    return { data, error }
  }
}

// Real-time subscriptions
export const realtime = {
  // Subscribe to project changes
  subscribeToProject(projectId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`project:${projectId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'projects',
          filter: `id=eq.${projectId}`
        }, 
        callback
      )
      .subscribe()
  },

  // Subscribe to user's projects
  subscribeToUserProjects(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`user-projects:${userId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'projects',
          filter: `user_id=eq.${userId}`
        }, 
        callback
      )
      .subscribe()
  }
}

// Error handling utility
export const handleSupabaseError = (error: any) => {
  if (error?.message) {
    console.error('Supabase Error:', error.message)
    return error.message
  }
  console.error('Unknown Supabase Error:', error)
  return 'An unexpected error occurred'
}
