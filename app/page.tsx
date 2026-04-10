'use client';

import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import { Button } from '@/components/common';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();
  const featuresRef = useRef(null);

  useEffect(() => {
    // Animate feature cards on scroll
    const featureCards = gsap.utils.toArray('.feature-card') as Element[];
    
    featureCards.forEach((card, idx) => {
      gsap.fromTo(
        card as unknown as gsap.TweenTarget,
        { opacity: 0, y: 50, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          delay: idx * 0.15,
          scrollTrigger: {
            trigger: card,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
          ease: 'power3.out',
        }
      );

      // Add hover animation
      card.addEventListener('mouseenter', () => {
        gsap.to(card, {
          y: -12,
          boxShadow: '0 25px 50px -12px rgba(59, 130, 246, 0.3)',
          duration: 0.4,
          overwrite: 'auto',
        });
        gsap.to(card.querySelector('.feature-icon'), {
          scale: 1.15,
          rotation: 5,
          duration: 0.4,
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          y: 0,
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          duration: 0.4,
          overwrite: 'auto',
        });
        gsap.to(card.querySelector('.feature-icon'), {
          scale: 1,
          rotation: 0,
          duration: 0.4,
        });
      });
    });

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  const handleExplore = () => {
    if (user) {
      if (user.role === 'employer' || user.role === 'admin') {
        router.push('/employer');
      } else {
        router.push('/dashboard');
      }
    } else {
      router.push('/signup');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Modern Header with Glassmorphism */}
      <header className="fixed top-0 left-0 right-0 z-50">
        {/* Backdrop blur background */}
        <div className="absolute inset-0 bg-white/80 backdrop-blur-xl border-b border-white/20 shadow-lg"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer group">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <span className="text-white font-bold text-lg">A</span>
                </div>
                <div>
                  <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">AKIJ</div>
                  <div className="text-xs text-gray-500 font-semibold -mt-1">ASSESSMENT</div>
                </div>
              </div>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <a href="#features" className="px-4 py-2 text-gray-700 hover:text-blue-600 rounded-lg transition-all duration-300 font-medium group relative">
                Features
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-blue-600 to-blue-700 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
              </a>
              <a href="#how-it-works" className="px-4 py-2 text-gray-700 hover:text-blue-600 rounded-lg transition-all duration-300 font-medium group relative">
                How It Works
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-blue-600 to-blue-700 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
              </a>
              <a href="#benefits" className="px-4 py-2 text-gray-700 hover:text-blue-600 rounded-lg transition-all duration-300 font-medium group relative">
                Benefits
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-blue-600 to-blue-700 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
              </a>
            </nav>

            {/* Auth Section */}
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <div className="px-4 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-medium text-sm">
                    {user.name}
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      router.push('/signin');
                    }}
                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-300 font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/signin">
                    <button className="hidden sm:inline-block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-300 font-medium">
                      Sign In
                    </button>
                  </Link>
                  <Link href="/signup">
                    <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition-all duration-300 font-medium">
                      Get Started
                    </button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      
      {/* Add padding top to account for fixed header */}
      <div className="h-20 md:h-20"></div>

      {/* Main Content */}
      <main className="overflow-hidden">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 opacity-20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 opacity-20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* Left Content */}
              <div className="space-y-8">
                <div>
                  <h1 className="text-6xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tight">
                    Online Assessment <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Platform</span>
                  </h1>
                  <p className="text-lg md:text-xl text-gray-200 leading-relaxed font-light tracking-wide">
                    Create and manage professional online exams with ease. Assess candidates in real-time with our modern, secure, and scalable platform.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleExplore}
                    className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition transform hover:scale-105 shadow-lg"
                  >
                    Get Started Free
                  </button>
                  <Link href="https://github.com" target="_blank">
                    <button className="px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-blue-900 transition">
                      View Demo
                    </button>
                  </Link>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-6 pt-8">
                  <div>
                    <div className="text-3xl font-bold text-white">16+</div>
                    <div className="text-sm text-gray-400">Sample Tests</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-white">150+</div>
                    <div className="text-sm text-gray-400">Questions</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-white">99.9%</div>
                    <div className="text-sm text-gray-400">Uptime</div>
                  </div>
                </div>
              </div>

              {/* Right Content - Professional Image */}
              <div className="hidden md:block relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur-3xl opacity-25"></div>
                <div className="relative rounded-3xl overflow-hidden shadow-2xl h-full min-h-96">
                  <Image
                    src="/hero-professional.jpg"
                    alt="Professional Assessment Platform"
                    width={500}
                    height={600}
                    quality={85}
                    priority
                    className="w-full h-full object-cover"
                  />
                  {/* Overlay gradient for better text contrast if needed */}
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="relative py-24 bg-gradient-to-b from-gray-50 via-white to-gray-50 overflow-hidden" ref={featuresRef}>
          {/* Decorative background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full blur-3xl opacity-40"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-100 rounded-full blur-3xl opacity-40"></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="text-6xl font-black text-gray-900 mb-6 leading-tight tracking-tight">
                Powerful <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Features</span>
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light tracking-wide">
                Everything you need to create, manage, and analyze professional online exams efficiently
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: '📝',
                  title: 'Easy Test Creation',
                  description: 'Create tests with multiple question types: multiple-choice, true-false, and short-answer with beautiful WYSIWYG editor',
                  gradient: 'from-blue-500 to-cyan-500',
                  accentColor: 'blue',
                },
                {
                  icon: '⏱️',
                  title: 'Real-Time Timer',
                  description: 'Auto-submit exams when time expires with live countdown timers and configurable durations',
                  gradient: 'from-purple-500 to-pink-500',
                  accentColor: 'purple',
                },
                {
                  icon: '📊',
                  title: 'Instant Analytics',
                  description: 'Get instant scoring with detailed analytics, performance graphs, and candidate benchmarking',
                  gradient: 'from-emerald-500 to-teal-500',
                  accentColor: 'emerald',
                },
                {
                  icon: '👥',
                  title: 'Candidate Management',
                  description: 'View all candidates, their scores, and detailed performance information with export capabilities',
                  gradient: 'from-orange-500 to-red-500',
                  accentColor: 'orange',
                },
                {
                  icon: '🔐',
                  title: 'Enterprise Security',
                  description: 'JWT authentication, password hashing, encrypted data, and industry-standard security protocols',
                  gradient: 'from-indigo-500 to-blue-500',
                  accentColor: 'indigo',
                },
                {
                  icon: '📱',
                  title: 'Fully Responsive',
                  description: 'Seamless experience across desktop, tablet, and mobile devices with optimized performance',
                  gradient: 'from-rose-500 to-pink-500',
                  accentColor: 'rose',
                },
              ].map((feature, idx) => (
                <div
                  key={idx}
                  className="feature-card group relative bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500"
                >
                  {/* Gradient border effect */}
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>

                  {/* Top accent bar */}
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${feature.gradient} rounded-t-2xl transform scaleX-0 group-hover:scaleX-100 transition-transform duration-500 origin-left`}></div>

                  <div className="relative z-10">
                    {/* Icon */}
                    <div className={`feature-icon inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg mb-6 transition-all duration-300`}>
                      <span className="text-3xl">{feature.icon}</span>
                    </div>

                    {/* Title */}
                    <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-gray-900 group-hover:to-gray-700 group-hover:bg-clip-text transition-all duration-300">
                      {feature.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-600 leading-relaxed mb-6 group-hover:text-gray-700">
                      {feature.description}
                    </p>

                    {/* Bottom accent */}
                    <div className="flex items-center gap-2 text-sm font-semibold text-transparent bg-gradient-to-r from-gray-900 via-blue-600 to-gray-900 bg-clip-text opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      Learn more
                      <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </div>
                  </div>

                  {/* Background glow on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-500`}></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="text-6xl font-black text-gray-900 mb-6 tracking-tight">How It <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Works</span></h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light tracking-wide">Four simple steps to create and manage professional assessments</p>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: '1', icon: '👤', title: 'Sign Up', desc: 'Create your account as employer or candidate', color: 'from-blue-500 to-cyan-500' },
                { step: '2', icon: '📝', title: 'Create Test', desc: 'Add questions and configure exam settings', color: 'from-purple-500 to-pink-500' },
                { step: '3', icon: '🚀', title: 'Publish', desc: 'Make test available to candidates', color: 'from-emerald-500 to-teal-500' },
                { step: '4', icon: '📊', title: 'Analyze', desc: 'View results and candidate performance', color: 'from-orange-500 to-red-500' },
              ].map((item, idx) => (
                <div key={idx} className="group relative">
                  {/* Background gradient */}
                  <div className={`absolute -inset-0.5 bg-gradient-to-br ${item.color} rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-300 ease-out`}></div>
                  
                  {/* Card content */}
                  <div className="relative bg-white rounded-2xl p-8 flex flex-col items-center text-center shadow-lg group-hover:shadow-2xl transition-all duration-300 h-full">
                    {/* Step number with gradient */}
                    <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 mb-4`}>
                      <div className="flex flex-col items-center">
                        <span className="text-white text-sm font-semibold">STEP</span>
                        <span className="text-white text-2xl font-bold">{item.step}</span>
                      </div>
                    </div>

                    {/* Icon */}
                    <div className="text-5xl mb-4 group-hover:scale-125 transition-transform duration-300">{item.icon}</div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 mb-3 tracking-tight">{item.title}</h3>

                    {/* Description */}
                    <p className="text-gray-600 leading-relaxed text-sm flex-grow">{item.desc}</p>

                    {/* Bottom accent line */}
                    <div className={`mt-6 h-1 w-0 bg-gradient-to-r ${item.color} rounded-full group-hover:w-12 transition-all duration-300`}></div>
                  </div>

                  {/* Connector arrow */}
                  {idx < 3 && (
                    <div className="hidden md:flex absolute -right-8 top-1/2 -translate-y-1/2 items-center justify-center text-gray-400 group-hover:text-blue-600 transition-colors duration-300">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="py-24 bg-gradient-to-b from-white via-blue-50 to-indigo-50 relative overflow-hidden">
          {/* Animated background circles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-6xl font-black text-gray-900 mb-6 tracking-tight">Why Choose <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">AKIJ</span>?</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light tracking-wide">Industry-leading features designed to simplify your assessment process</p>
            </div>

            <div className="grid md:grid-cols-2 gap-16 items-center mb-16">
              {/* Benefits List */}
              <div className="space-y-6">
                <h3 className="text-4xl font-black text-gray-900 mb-8 tracking-tight">Everything You <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Need</span></h3>
                {[
                  { icon: '⚡', title: 'Fast & Reliable', desc: 'Enterprise-grade performance with 99.9% uptime guarantee' },
                  { icon: '🎯', title: 'Easy to Use', desc: 'No coding required - intuitive interface anyone can master' },
                  { icon: '📈', title: 'Real-Time Analytics', desc: 'Instant scoring with detailed performance insights and metrics' },
                  { icon: '🔒', title: 'Bank-Level Security', desc: 'Enterprise security protocols protecting your data always' },
                  { icon: '📱', title: 'Mobile Optimized', desc: 'Perfect experience on desktop, tablet, and mobile devices' },
                  { icon: '🌍', title: 'Scale Infinitely', desc: 'Handle unlimited candidates and assessments simultaneously' },
                ].map((benefit, idx) => (
                  <div key={idx} className="group flex gap-4 p-4 rounded-xl hover:bg-blue-50 transition-all duration-300">
                    <div className="text-4xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300">{benefit.icon}</div>
                    <div className="flex-grow">
                      <h4 className="font-bold text-gray-900 text-lg mb-1">{benefit.title}</h4>
                      <p className="text-gray-600 text-sm">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA Card */}
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-blue-700 rounded-3xl blur-2xl opacity-20"></div>
                <div className="relative bg-white rounded-3xl shadow-2xl p-12 border border-blue-100">
                  <div className="mb-8">
                    <h3 className="text-3xl font-bold text-gray-900 mb-4">Ready to Get Started?</h3>
                    <p className="text-gray-600 text-lg leading-relaxed">
                      Join hundreds of organizations using AKIJ Assessment to create professional exams and evaluate candidates effectively.
                    </p>
                  </div>

                  <div className="space-y-4 mb-6">
                    <button
                      onClick={handleExplore}
                      className="w-full px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 text-lg"
                    >
                      Start Free Trial
                    </button>
                    <button className="w-full px-8 py-4 border-2 border-blue-600 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-all duration-300 text-lg">
                      Schedule a Demo
                    </button>
                  </div>

                  <p className="text-center text-gray-500 text-sm">No credit card required • Free for 14 days</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tech Stack Section */}
        <section className="py-24 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
          {/* Animated stars background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
            <div className="absolute top-20 left-10 w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            <div className="absolute top-40 right-20 w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute bottom-20 left-1/2 w-2 h-2 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-6xl font-black text-gray-900 mb-6 tracking-tight">Built with Modern <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Technology</span></h2>
              <p className="text-lg text-gray-600 font-light tracking-wide">Powered by industry-leading frameworks and tools</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {[
                { name: 'Next.js', icon: '⚡', color: 'from-black to-gray-800' },
                { name: 'React', icon: '⚛️', color: 'from-cyan-400 to-blue-500' },
                { name: 'MongoDB', icon: '🗄️', color: 'from-green-400 to-emerald-600' },
                { name: 'TypeScript', icon: '📘', color: 'from-blue-500 to-blue-700' },
                { name: 'Tailwind', icon: '🎨', color: 'from-cyan-400 to-blue-600' },
                { name: 'GSAP', icon: '✨', color: 'from-purple-400 to-pink-600' },
              ].map((tech, idx) => (
                <div
                  key={idx}
                  className="group relative h-32 rounded-2xl overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105"
                >
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${tech.color} opacity-90 group-hover:opacity-100 transition-opacity`}></div>

                  {/* Content */}
                  <div className="relative h-full flex flex-col items-center justify-center text-white shadow-lg group-hover:shadow-2xl transition-shadow">
                    <div className="text-5xl mb-3 group-hover:scale-125 transition-transform duration-300">{tech.icon}</div>
                    <p className="font-bold text-sm text-center px-2">{tech.name}</p>
                  </div>

                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Main CTA Section */}
        <section className="py-24 relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-600 to-blue-700">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 opacity-20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 opacity-20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-6xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tight">
              Ready to Transform Your <span className="bg-gradient-to-r from-blue-200 to-cyan-200 bg-clip-text text-transparent">Assessment</span> Process?
            </h2>
            <p className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto font-light tracking-wide">
              Join hundreds of organizations creating professional assessments. Start free today, no credit card required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleExplore}
                className="px-10 py-4 bg-white text-blue-600 font-bold rounded-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 shadow-lg text-lg"
              >
                Start Free Trial
              </button>
              <button className="px-10 py-4 border-2 border-white text-white font-bold rounded-xl hover:bg-white/10 transition-all duration-300 text-lg">
                Schedule Demo
              </button>
            </div>
            <p className="text-blue-100 text-sm mt-8">✨ No credit card required • 14 days free • Full feature access</p>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-24 bg-gradient-to-b from-slate-50 via-blue-50 to-cyan-50 relative overflow-hidden">
          {/* Animated background shapes */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 right-20 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute bottom-20 left-20 w-96 h-96 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-6xl font-black text-gray-900 mb-6 tracking-tight">Loved by <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Organizations</span></h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light tracking-wide">See what industry leaders say about AKIJ Assessment</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  name: 'Sarah Johnson',
                  role: 'HR Director, TechCorp',
                  quote: 'AKIJ Assessment saved us 40% of our hiring time. The analytics are incredibly detailed.',
                  avatar: '👩‍💼',
                },
                {
                  name: 'Michael Chen',
                  role: 'CEO, EduFlow',
                  quote: 'The platform is so intuitive. Our team set up 20+ assessments in the first week!',
                  avatar: '👨‍💼',
                },
                {
                  name: 'Emma Rodriguez',
                  role: 'Training Manager, Global Solutions',
                  quote: 'Real-time results and candidate insights have transformed our evaluation process.',
                  avatar: '👩‍🏫',
                },
              ].map((testimonial, idx) => (
                <div key={idx} className="bg-white rounded-2xl shadow-lg p-8 border-t-4 border-blue-600 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-start gap-4 mb-6">
                    <span className="text-5xl">{testimonial.avatar}</span>
                    <div>
                      <h4 className="font-bold text-gray-900 text-lg tracking-tight">{testimonial.name}</h4>
                      <p className="text-sm text-gray-600 font-light">{testimonial.role}</p>
                    </div>
                  </div>
                  <p className="text-gray-700 italic leading-relaxed font-light">&ldquo;{testimonial.quote}&rdquo;</p>
                  <div className="flex gap-1 mt-4">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-yellow-400 text-lg\">★</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24 bg-gradient-to-b from-white via-gray-50 to-white relative overflow-hidden">
          {/* Background grid pattern */}
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-6xl font-black text-gray-900 mb-6 tracking-tight">Frequently Asked <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Questions</span></h2>
              <p className="text-lg text-gray-600 font-light tracking-wide">Everything you need to know about AKIJ Assessment</p>
            </div>

            <div className="space-y-4">
              {[
                {
                  q: 'How long does it take to create a test?',
                  a: 'You can create a basic test in just 5 minutes. Our intuitive builder lets you add questions, set timers, and publish in seconds.',
                },
                {
                  q: 'Can I use custom branding?',
                  a: 'Yes! Add your company logo, colors, and custom messaging. Your candidates will see your brand throughout the experience.',
                },
                {
                  q: 'What types of questions are supported?',
                  a: 'We support multiple-choice, true/false, short answer, and more. Each with detailed scoring and analytics.',
                },
                {
                  q: 'How secure is candidate data?',
                  a: 'Enterprise-grade security with AES-256 encryption, JWT tokens, and GDPR compliance. Your data is protected.',
                },
              ].map((faq, idx) => (
                <details key={idx} className="group border-b border-gray-200 pb-4">
                  <summary className="flex items-center justify-between cursor-pointer py-4 font-bold text-gray-900 text-lg hover:text-blue-600 transition-colors">
                    {faq.q}
                    <span className="transition-transform duration-300 group-open:rotate-180">▼</span>
                  </summary>
                  <p className="text-gray-600 leading-relaxed ml-4 pb-4">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Security & Trust Section */}
        <section className="py-24 bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden">
          {/* Animated background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative grid md:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-6xl font-black text-gray-900 mb-8 tracking-tight">Security & <span className="bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">Compliance</span></h2>
                <div className="space-y-6">
                  {[
                    { icon: '🔒', title: 'End-to-End Encryption', desc: 'AES-256 encryption for all data in transit and at rest' },
                    { icon: '✓', title: 'GDPR Compliant', desc: 'Full GDPR compliance with data privacy controls' },
                    { icon: '🛡️', title: 'Enterprise Security', desc: 'SOC 2 Type II certified with regular audits' },
                    { icon: '🔐', title: 'Data Backup', desc: 'Daily automated backups with 99.9% uptime SLA' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-4">
                      <span className="text-4xl">{item.icon}</span>
                      <div>
                        <h4 className="font-bold text-gray-900 text-lg">{item.title}</h4>
                        <p className="text-gray-600">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-2xl p-12 border-l-8 border-blue-600">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Trusted by Industry Leaders</h3>
                <div className="grid grid-cols-2 gap-6 mb-8">
                  {['TechCorp', 'EduFlow', 'Global Inc', 'StartupHub'].map((company, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-lg p-4 text-center">
                      <p className="font-semibold text-gray-700">{company}</p>
                      <p className="text-sm text-gray-500">Verified Client</p>
                    </div>
                  ))}
                </div>
                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <p className="text-gray-700 mb-2">
                    <span className="font-bold text-2xl text-blue-600">10K+</span> assessments created
                  </p>
                  <p className="text-gray-700">
                    <span className="font-bold text-2xl text-blue-600">50K+</span> candidates assessed
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="py-24 bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative overflow-hidden">
          {/* Animated background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse"></div>
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>
          <div className="relative max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-5xl font-black text-white mb-4 tracking-tight">Stay <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Updated</span></h2>
            <p className="text-lg text-gray-300 mb-10 font-light tracking-wide">Get the latest updates, tips, and exclusive offers delivered to your inbox.</p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:border-blue-400 transition-colors"
              />
              <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-lg hover:shadow-2xl transition-all duration-300 whitespace-nowrap">
                Subscribe
              </button>
            </div>
            <p className="text-gray-400 text-sm mt-6">We respect your privacy. Unsubscribe at any time.</p>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-500 bg-clip-text text-transparent">AKIJ</div>
                <div className="text-xs text-gray-400 font-semibold">ASSESSMENT</div>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Modern online assessment platform for creating and managing professional exams.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="text-gray-400 hover:text-blue-400 transition">Features</a></li>
                <li><a href="#how-it-works" className="text-gray-400 hover:text-blue-400 transition">How It Works</a></li>
                <li><a href="./COMPLETE_GUIDE.md" className="text-gray-400 hover:text-blue-400 transition">Documentation</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition">About</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition">Blog</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition">Privacy Policy</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition">Terms of Service</a></li>
                <li><a href="#" className="text-gray-400 hover:text-blue-400 transition">Security</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
              <p className="text-gray-400 text-sm">&copy; 2024 AKIJ Resource. All rights reserved.</p>
              <div className="flex gap-6">
                <a href="#" className="text-gray-400 hover:text-blue-400 transition text-sm">Twitter</a>
                <a href="#" className="text-gray-400 hover:text-blue-400 transition text-sm">LinkedIn</a>
                <a href="#" className="text-gray-400 hover:text-blue-400 transition text-sm">GitHub</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
