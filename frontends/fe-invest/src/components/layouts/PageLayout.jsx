/**
 * Shared layout for content pages: consistent padding, max-width, subtle gradient background.
 * Use fullWidth to let the page use the full viewport width (e.g. Opportunities).
 */
export default function PageLayout({ children, className = '', fullWidth = false }) {
  return (
    <div className={`min-h-screen bg-white text-slate-900 dark:bg-[#0c1222] dark:text-slate-100 ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.08),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.08),transparent)] pointer-events-none" aria-hidden />
      <div className={`relative ${fullWidth ? 'w-full max-w-full min-w-0' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 md:pt-28 md:pb-28'}`}>
        {children}
      </div>
    </div>
  );
}
