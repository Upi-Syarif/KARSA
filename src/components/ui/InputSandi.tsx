import { useState, type InputHTMLAttributes } from 'react'
import { IkonMata } from './Ikon'

export function InputSandi(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [lihat, setLihat] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={lihat ? 'text' : 'password'} className="input pr-12" />
      <button
        type="button"
        onClick={() => setLihat((v) => !v)}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-500 hover:text-navy"
        aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
        aria-pressed={lihat}
      >
        <IkonMata size={18} />
      </button>
    </div>
  )
}
