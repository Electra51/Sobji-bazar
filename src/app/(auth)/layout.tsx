export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20">
      <div className="w-full">{children}</div>
    </div>
  )
}
