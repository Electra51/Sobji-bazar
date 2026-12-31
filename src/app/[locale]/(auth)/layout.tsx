export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-muted/20">
      <div className="my-auto w-full">{children}</div>
    </div>
  )
}
