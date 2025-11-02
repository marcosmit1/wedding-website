"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-md"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "relative w-full max-w-2xl bg-white shadow-2xl",
                className
              )}
            >
              {title && (
                <div className="mb-10 px-8 pt-10 md:px-12 md:pt-12">
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex flex-1 items-center">
                      <span className="h-px flex-1 bg-border" />
                      <span className="shrink-0 px-4 font-serif text-4xl font-light tracking-tight text-foreground md:text-5xl">
                        {title}
                      </span>
                      <span className="h-px flex-1 bg-border" />
                    </div>
                    <button
                      onClick={onClose}
                      className="ml-4 rounded-sm p-2 text-muted/70 transition-all hover:bg-accent hover:text-foreground"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}
              <div className="px-8 pb-10 md:px-12 md:pb-12">
                {children}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

