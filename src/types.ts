export type Profile = {
    id: string
    email: string
    full_name: string
    role: 'manager' | 'employee'
}

export type Task = {
    id: string
    title: string
    description: string
    status: 'pending' | 'in-progress' | 'completed'
    assigned_to: string | null
    created_by: string
    created_at: string
    profiles?: Profile // assigned_to join
}
