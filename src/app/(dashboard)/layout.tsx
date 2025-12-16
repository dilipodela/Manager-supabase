"use client"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { LogOut, User, Sparkles } from "lucide-react"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { ModeToggle } from "@/components/mode-toggle"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const [email, setEmail] = useState<string | null>(null)

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) setEmail(user.email || null)
        }
        getUser()
    }, [])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push("/login")
    }

    return (
        <div className="min-h-screen text-foreground transition-colors duration-300">
            {/* Glass Navbar */}
            <nav className="sticky top-0 z-50 border-b border-border bg-background/50 backdrop-blur-xl supports-[backdrop-filter]:bg-background/50">
                <div className="flex h-16 items-center px-6 container mx-auto">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2"
                    >
                        <div className="rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 p-2 text-white">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <h2 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground">
                            ToDo Team
                        </h2>
                    </motion.div>

                    <div className="ml-auto flex items-center space-x-4">
                        {email && (
                            <div className="hidden md:flex items-center text-sm text-muted-foreground mr-2 bg-secondary px-3 py-1 rounded-full border border-border">
                                <User className="mr-2 h-4 w-4" />
                                {email}
                            </div>
                        )}
                        <ModeToggle />
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleLogout}
                                className="hover:bg-destructive/10 hover:text-destructive transition-colors"
                            >
                                <LogOut className="mr-2 h-4 w-4" />
                                Logout
                            </Button>
                        </motion.div>
                    </div>
                </div>
            </nav>

            {/* Main Content Area */}
            <main className="container mx-auto p-6 relative z-0">
                {children}
            </main>
        </div>
    )
}
