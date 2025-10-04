
"use client";

import { StandardLoginForm } from "@/components/login-form-standard";
import Image from "next/image";
import { Suspense } from 'react';
import React from "react";

function LoginPageContent() {
  return (
    <div className="w-full min-h-screen flex flex-col p-4 relative overflow-hidden">
      {/* Background Shapes */}
      <div className="absolute top-0 -left-1/4 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-1/4 w-96 h-96 bg-sky-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      {/* Main Content - Centered */}
      <main className="flex-grow flex items-center justify-center">
        <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-8">
          <div className="text-center">
              <h1 
                className="text-4xl font-headline font-bold text-primary whitespace-nowrap"
                style={{ textShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)' }}
              >
                Busisoft Leave Portal
              </h1>
              <p 
                className="text-xl font-headline font-medium text-primary/80"
                style={{ textShadow: '0px 1px 2px rgba(0, 0, 0, 0.1)' }}
              >
                ระบบจัดการวันลา
              </p>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 space-y-6 w-full mb-8">
            <div className="flex justify-center mb-6">
               <Image
                  id="login-logo"
                  src="https://busisoft.co.th/wp-content/uploads/2020/11/logo.png"
                  alt="Busisoft Logo"
                  width={150}
                  height={150}
                  className="object-contain"
                  data-ai-hint="company logo"
                />
            </div>
            <StandardLoginForm />
          </div>
        </div>
      </main>

       {/* Footer */}
      <footer className="text-center text-sm text-muted-foreground py-4">
        © Copyright {new Date().getFullYear()} Busisoft (Thailand) Company Limited. All rights reserved.
      </footer>

       <style jsx global>{`
        body {
          background: linear-gradient(135deg, hsl(var(--background)) 0%, #C7E0F0 100%) !important;
        }

        #login-logo {
          filter: brightness(0) saturate(100%) invert(48%) sepia(85%) saturate(1469%) hue-rotate(180deg) brightness(95%) contrast(88%);
        }

        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
      `}</style>
    </div>
  );
}


export default function LoginPageWrapper() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center min-h-screen">Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}
