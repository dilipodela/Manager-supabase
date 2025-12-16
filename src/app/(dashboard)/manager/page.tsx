"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { toast } from "sonner"
import { Trash2, Plus, ShieldCheck, CheckCircle2, Clock, Pencil } from "lucide-react"
import type { Task, Profile } from "@/types"
import { motion, AnimatePresence } from "framer-motion"

// Animation Variants
const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
}

export default function ManagerPage() {
    const [tasks, setTasks] = useState<Task[]>([])
    const [employees, setEmployees] = useState<Profile[]>([])
    const [allUsers, setAllUsers] = useState<Profile[]>([])
    const [newTaskTitle, setNewTaskTitle] = useState("")
    const [newTaskDesc, setNewTaskDesc] = useState("")
    const [newTaskAssignee, setNewTaskAssignee] = useState<string>("")
    const [loading, setLoading] = useState(true)

    // Edit State
    const [editingTask, setEditingTask] = useState<Task | null>(null)
    const [editTitle, setEditTitle] = useState("")
    const [editDesc, setEditDesc] = useState("")
    const [editAssignee, setEditAssignee] = useState("")
    const [editStatus, setEditStatus] = useState("")

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        const { data: userData } = await supabase
            .from("profiles")
            .select("*")
            .order("full_name", { ascending: true })

        if (userData) {
            setAllUsers(userData as Profile[])
            setEmployees(userData.filter((u: Profile) => u.role === 'employee') as Profile[])
        }

        const { data: taskData, error } = await supabase
            .from("tasks")
            .select(`*, profiles:assigned_to (full_name, email)`)
            .order("created_at", { ascending: false })

        if (taskData) setTasks(taskData as unknown as Task[])
        setLoading(false)
    }

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newTaskTitle) return

        try {
            const { error } = await supabase.from("tasks").insert({
                title: newTaskTitle,
                description: newTaskDesc,
                assigned_to: newTaskAssignee || null,
                status: "pending"
            })

            if (error) throw error
            toast.success("Task created successfully")
            setNewTaskTitle("")
            setNewTaskDesc("")
            setNewTaskAssignee("")
            fetchData()
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    const handleDeleteTask = async (id: string) => {
        if (!confirm("Are you sure you want to delete this task?")) return
        try {
            const { error } = await supabase.from("tasks").delete().eq("id", id)
            if (error) throw error
            toast.success("Task deleted")
            setTasks(tasks.filter(t => t.id !== id))
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    const handlePromote = async (userId: string) => {
        if (!confirm("Confirm Promotion?")) return;
        try {
            const { error } = await supabase
                .from("profiles")
                .update({ role: "manager" })
                .eq("id", userId)
            if (error) throw error
            toast.success("User promoted")
            fetchData()
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    const openEditDialog = (task: Task) => {
        setEditingTask(task)
        setEditTitle(task.title)
        setEditDesc(task.description || "")
        setEditAssignee(task.assigned_to || "unassigned")
        setEditStatus(task.status)
    }

    const handleUpdateTask = async () => {
        if (!editingTask) return
        try {
            const { error } = await supabase
                .from("tasks")
                .update({
                    title: editTitle,
                    description: editDesc,
                    assigned_to: editAssignee === "unassigned" ? null : editAssignee,
                    status: editStatus
                })
                .eq("id", editingTask.id)

            if (error) throw error
            toast.success("Task updated")
            setEditingTask(null)
            fetchData()
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            <div className="flex justify-between items-center">
                <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400 drop-shadow-sm">
                    Manager Dashboard
                </h1>
            </div>

            <Tabs defaultValue="tasks" className="space-y-6">
                <TabsList className="bg-background/20 backdrop-blur-md border border-border p-1 rounded-xl">
                    <TabsTrigger value="tasks" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white transition-all">Tasks</TabsTrigger>
                    <TabsTrigger value="team" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white transition-all">Team Management</TabsTrigger>
                </TabsList>

                {/* TASKS TAB */}
                <TabsContent value="tasks" className="space-y-6">
                    <Card className="bg-white/60 dark:bg-black/40 backdrop-blur-2xl border-white/60 dark:border-white/10 shadow-lg shadow-violet-500/5 dark:shadow-violet-500/10 overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500" />
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 dark:from-violet-400 dark:to-fuchsia-400">Create New Mission</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleCreateTask} className="flex flex-col gap-4 md:flex-row md:items-end p-2">
                                <div className="flex-1 space-y-2">
                                    <Label htmlFor="title" className="text-foreground font-medium">Task Title</Label>
                                    <Input
                                        id="title"
                                        value={newTaskTitle}
                                        onChange={(e) => setNewTaskTitle(e.target.value)}
                                        placeholder="e.g. Launch Marketing Campaign"
                                        className="bg-white/50 dark:bg-white/5 border-white/60 dark:border-white/10 focus-visible:ring-violet-500 shadow-sm"
                                        required
                                    />
                                </div>
                                <div className="flex-1 space-y-2">
                                    <Label htmlFor="desc" className="text-foreground font-medium">Description</Label>
                                    <Input
                                        id="desc"
                                        value={newTaskDesc}
                                        onChange={(e) => setNewTaskDesc(e.target.value)}
                                        placeholder="Optional details..."
                                        className="bg-white/50 dark:bg-white/5 border-white/60 dark:border-white/10 focus-visible:ring-violet-500 shadow-sm"
                                    />
                                </div>
                                <div className="w-full md:w-[200px] space-y-2">
                                    <Label>Assign To</Label>
                                    <Select value={newTaskAssignee} onValueChange={setNewTaskAssignee}>
                                        <SelectTrigger className="bg-background/50 border-input">
                                            <SelectValue placeholder="Select Employee" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-background border-border text-foreground">
                                            <SelectItem value="unassigned">Unassigned</SelectItem>
                                            {employees.map(emp => (
                                                <SelectItem key={emp.id} value={emp.id}>{emp.full_name || emp.email}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/20 w-full md:w-auto">
                                        <Plus className="mr-2 h-4 w-4" /> Create
                                    </Button>
                                </motion.div>
                            </form>
                        </CardContent>
                    </Card>

                    {loading ? <div className="text-center p-10 text-muted-foreground animate-pulse">Loading mission data...</div> : (
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="show"
                            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                        >
                            <AnimatePresence mode="popLayout">
                                {tasks.map(task => (
                                    <motion.div
                                        key={task.id}
                                        variants={item}
                                        layout
                                        whileHover={{ y: -8, scale: 1.02, transition: { type: "spring", stiffness: 300 } }}
                                    >
                                        <Card className="group h-full bg-white/40 dark:bg-black/40 backdrop-blur-xl border-white/60 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-lg dark:shadow-blue-500/5 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] dark:hover:shadow-violet-500/10 transition-all cursor-pointer">
                                            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                                                <CardTitle className="text-lg font-bold text-foreground leading-tight tracking-tight">
                                                    {task.title}
                                                </CardTitle>
                                                <div className="flex gap-1 -mr-2 -mt-1">
                                                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-muted-foreground hover:text-blue-400 hover:bg-blue-500/10"
                                                            onClick={(e) => { e.stopPropagation(); openEditDialog(task); }}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                    </motion.div>
                                                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </motion.div>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <p className="text-sm text-muted-foreground mb-6 line-clamp-2 min-h-[40px]">{task.description || "No description provided."}</p>
                                                <div className="flex flex-col gap-3 text-sm mt-auto">
                                                    <div className="flex justify-between items-center p-2 rounded-lg bg-background/50 border border-border">
                                                        <div className="flex items-center text-muted-foreground">
                                                            {task.status === 'completed' ? <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" /> : <Clock className="mr-2 h-4 w-4 text-amber-500" />}
                                                            Status
                                                        </div>
                                                        <Badge variant="outline" className={`${task.status === 'completed' ? 'border-green-500/50 text-green-600 dark:text-green-400 bg-green-500/10' : 'border-amber-500/50 text-amber-600 dark:text-amber-400 bg-amber-500/10'} capitalize`}>
                                                            {task.status}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex justify-between items-center px-2">
                                                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Assignee</span>
                                                        <span className="text-sm font-medium text-foreground">{(task.profiles as any)?.full_name || "Unassigned"}</span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {tasks.length === 0 && (
                                <motion.div variants={item} className="col-span-full text-center py-20 bg-background/50 rounded-3xl border border-dashed border-border">
                                    <p className="text-muted-foreground">No tasks active. Create one to get started.</p>
                                </motion.div>
                            )}
                        </motion.div>
                    )}
                </TabsContent>

                {/* TEAM TAB */}
                <TabsContent value="team">
                    <Card className="bg-white/60 dark:bg-black/40 backdrop-blur-xl border-border">
                        <CardHeader>
                            <CardTitle>Team Roster</CardTitle>
                            <CardDescription>Manage access levels and roles.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {allUsers.map((user, i) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        key={user.id}
                                        className="flex items-center justify-between p-4 border border-border rounded-xl bg-background/50 hover:bg-background/80 transition-colors"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold ${user.role === 'manager' ? 'bg-violet-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>
                                                {user.full_name?.[0]?.toUpperCase() || "U"}
                                            </div>
                                            <div>
                                                <p className="font-medium text-foreground">{user.full_name || "Unknown Name"}</p>
                                                <p className="text-sm text-muted-foreground">{user.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Badge variant="outline" className={`${user.role === 'manager' ? 'border-violet-500 text-violet-500' : 'border-border text-muted-foreground'}`}>
                                                {user.role}
                                            </Badge>
                                            {user.role === 'employee' && (
                                                <Button size="sm" variant="ghost" className="hover:text-violet-500 hover:bg-violet-500/10" onClick={() => handlePromote(user.id)}>
                                                    <ShieldCheck className="mr-2 h-4 w-4" />
                                                    Promote
                                                </Button>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Edit Task Dialog */}
            <Dialog open={editingTask !== null} onOpenChange={(open) => !open && setEditingTask(null)}>
                <DialogContent className="bg-background border-border text-foreground">
                    <DialogHeader>
                        <DialogTitle>Edit Task</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Title</Label>
                            <Input
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="bg-background/50 border-input"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Input
                                value={editDesc}
                                onChange={(e) => setEditDesc(e.target.value)}
                                className="bg-background/50 border-input"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Assign To</Label>
                            <Select value={editAssignee} onValueChange={setEditAssignee}>
                                <SelectTrigger className="bg-background/50 border-input">
                                    <SelectValue placeholder="Select Employee" />
                                </SelectTrigger>
                                <SelectContent className="bg-background border-border text-foreground">
                                    <SelectItem value="unassigned">Unassigned</SelectItem>
                                    {employees.map(emp => (
                                        <SelectItem key={emp.id} value={emp.id}>{emp.full_name || emp.email}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={editStatus} onValueChange={setEditStatus}>
                                <SelectTrigger className="bg-background/50 border-input">
                                    <SelectValue placeholder="Select Status" />
                                </SelectTrigger>
                                <SelectContent className="bg-background border-border text-foreground">
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="in-progress">In Progress</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setEditingTask(null)}>Cancel</Button>
                        <Button onClick={handleUpdateTask} className="bg-violet-600 hover:bg-violet-700 text-white">Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </motion.div>
    )
}
