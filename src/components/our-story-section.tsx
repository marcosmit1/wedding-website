"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export function OurStorySection() {
  return (
    <>
      {/* Divider */}
      <section className="bg-background px-4 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
          >
            <span className="flex items-center">
              <span className="h-px flex-1 bg-border" />
              <span className="shrink-0 px-4 font-serif text-2xl font-light text-foreground md:text-3xl">
                ∗
              </span>
              <span className="h-px flex-1 bg-border" />
            </span>
          </motion.div>
        </div>
      </section>

      {/* Couple Introduction Section */}
      <section className="bg-background py-20 md:py-32">
        <div className="flex justify-center px-4 md:px-8">
          <div className="grid w-full max-w-6xl grid-cols-1 gap-8 md:grid-cols-4 md:items-center md:gap-12">
            {/* Text Column */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-1"
            >
              <div className="max-w-prose md:max-w-none">
                <div className="mb-8 flex items-center md:hidden">
                  <span className="h-px flex-1 bg-border" />
                  <span className="shrink-0 px-4 font-serif text-3xl font-light tracking-tight text-foreground">
                    Our Story
                  </span>
                  <span className="h-px flex-1 bg-border" />
                </div>
                <h2 className="mb-6 hidden font-serif text-4xl font-light tracking-tight text-foreground md:block lg:text-5xl">
                  Our Story
                </h2>
                <p className="text-lg leading-relaxed text-muted md:text-xl md:leading-relaxed">
                  We met five years ago and knew immediately that we had found something special.
                  After years of adventures, laughter, and growing together, we&apos;re excited to
                  celebrate our love with our closest family and friends.
                </p>
                <p className="mt-6 text-lg leading-relaxed text-muted md:text-xl md:leading-relaxed">
                  We can&apos;t wait to share this beautiful day with you!
                </p>
              </div>
            </motion.div>

            {/* Image Column */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-3"
            >
              <Image
                src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=2468&auto=format&fit=crop&ixlib=rb-4.0.3"
                alt="Couple"
                width={2468}
                height={1645}
                className="h-auto w-full rounded-2xl object-cover"
                unoptimized
              />
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}

