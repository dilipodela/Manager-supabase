"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import type { Task } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Lock, Rocket, CheckCircle2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
}

const item = {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1 }
}

export default function EmployeePage() {
    const [tasks, setTasks] = useState<Task[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchTasks()
    }, [])

    const fetchTasks = async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data } = await supabase
            .from("tasks")
            .select("*")
            .eq("assigned_to", user.id)
            .order("created_at", { ascending: false })

        if (data) setTasks(data as Task[])
        setLoading(false)
    }

    const handleStatusChange = async (taskId: string, newStatus: string) => {
        try {
            setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus as any } : t))
            // Trigger confetti if completed? (Maybe later)
            if (newStatus === 'completed') toast.success("Task Completed! Great job!")
            else toast.success("Status Updated")

            const { error } = await supabase.from("tasks").update({ status: newStatus }).eq("id", taskId)

            if (error) {
                fetchTasks()
                throw error
            }
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
        >
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">My Mission Control</h2>
                    <p className="text-muted-foreground">Focus on your assigned tasks.</p>
                </div>
                <Badge variant="outline" className="px-3 py-1 border-border bg-background/50 text-muted-foreground">
                    <Lock className="mr-2 h-3 w-3" /> Read Only Mode
                </Badge>
            </div>

            {loading ? <div className="p-20 text-center animate-pulse text-muted-foreground">Scanning database...</div> : (
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                >
                    <AnimatePresence>
                        {tasks.map(task => (
                            <motion.div
                                key={task.id}
                                variants={item}
                                layout
                                whileHover={{ y: -8, scale: 1.02, transition: { type: "spring", stiffness: 300 } }}
                            >
                                <Card className={`h-full border-white/60 dark:border-white/10 transition-all duration-300 ${task.status === 'completed' ? 'opacity-60 bg-slate-100/50 dark:bg-white/5 grayscale-[0.5]' : 'bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-lg dark:shadow-blue-500/5 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] dark:hover:shadow-blue-500/10'}`}>
                                    {task.status !== 'completed' && <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-400/20 to-violet-400/20 blur-3xl rounded-full -mr-10 -mt-10" />}

                                    <CardHeader>
                                        <div className="flex justify-between items-start gap-4">
                                            <CardTitle className="leading-tight text-lg font-bold text-foreground">{task.title}</CardTitle>
                                            {task.status === 'completed' && <CheckCircle2 className="text-green-500 h-6 w-6" />}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <p className="text-sm text-muted-foreground min-h-[3rem]">{task.description || "No description available."}</p>

                                        <div className="space-y-3 pt-4 border-t border-border">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center">
                                                    <Rocket className="mr-1 h-3 w-3" /> Status
                                                </label>
                                                <Badge className={task.status === 'completed' ? 'bg-green-500/20 text-green-600 dark:text-green-400 hover:bg-green-500/20' : 'bg-blue-500/20 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20'}>{task.status}</Badge>
                                            </div>
                                            <Select value={task.status} onValueChange={(val) => handleStatusChange(task.id, val)}>
                                                <SelectTrigger className="w-full bg-background/50 border-input hover:bg-accent transition-colors">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="bg-background border-border text-foreground">
                                                    <SelectItem value="pending">Pending</SelectItem>
                                                    <SelectItem value="in-progress">In Progress</SelectItem>
                                                    <SelectItem value="completed">Completed</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    {tasks.length === 0 && (
                        <motion.div variants={item} className="col-span-full flex flex-col items-center justify-center p-12 border border-dashed border-border rounded-3xl bg-background/50">
                            <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-500 flex items-center justify-center mb-4 opacity-20">
                                <CheckCircle2 className="h-10 w-10 text-primary" />
                            </div>
                            <h3 className="text-xl font-medium text-foreground">All Clear</h3>
                            <p className="text-muted-foreground">You have no assigned tasks. Enjoy your day!</p>
                        </motion.div>
                    )}
                </motion.div>
            )}
        </motion.div>
    )
}
