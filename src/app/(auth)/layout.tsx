"use client"
import { motion } from "framer-motion"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative flex h-screen w-full items-center justify-center overflow-hidden">
            {/* Dynamic Background Elements */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute -top-1/2 -left-1/2 h-[1000px] w-[1000px] rounded-full bg-violet-500/20 blur-3xl"
            />
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.2, 0.4, 0.2],
                }}
                transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 1
                }}
                className="absolute -bottom-1/2 -right-1/2 h-[800px] w-[800px] rounded-full bg-blue-500/20 blur-3xl"
            />

            {/* Content */}
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="z-10 relative"
            >
                {children}
            </motion.div>
        </div>
    )
}
