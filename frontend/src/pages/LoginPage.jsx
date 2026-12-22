export default function LoginPage({ login, setLogin, loginError, onSubmit }) {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-[0_24px_70px_rgba(34,54,94,0.12)] sm:p-10">
        <img src="/logo.PNG" alt="Global Polyclinics" className="mb-2 h-20 w-auto object-contain" />
        <div className="text-[11px] font-bold tracking-[0.16em] text-blue-600">GLOBAL POLYCLINICS</div>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">Sign in</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Access your management workspace.</p>
        <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-4">
          <LoginInput label="Email" type="email" value={login.email} onChange={(value) => setLogin({ ...login, email: value })} />
          <LoginInput label="Password" type="password" value={login.password} onChange={(value) => setLogin({ ...login, password: value })} />
          {loginError && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{loginError}</div>}
          <button type="submit" className="h-11 rounded-lg bg-blue-700 px-5 font-bold text-white hover:bg-blue-800">Sign in</button>
        </form>
      </section>
    </main>
  );
}

function LoginInput({ label, type, value, onChange }) {
  return <label className="flex flex-col gap-2 text-sm font-bold text-slate-600">{label}<input className="h-11 w-full rounded-lg border border-slate-200 px-3 text-slate-900" type={type} value={value} onChange={(event) => onChange(event.target.value)} required /></label>;
}
