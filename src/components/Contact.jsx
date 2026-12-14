import { useState } from 'react'
import Specimen from './Specimen'
import { useLoad } from '../lib/useLoad'
import { LINKS } from '../data/content'

const MACRO = {
  type: 'arrowhead',
  dark: true,
  view: { height: 4.6, width: 8.5, yaw: 0.34, pitch: -0.16, roll: 0.12, x: 0.4, y: 0.3 },
}
const env = import.meta.env

export default function Contact() {
  const load = useLoad(1)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const v = Object.fromEntries(new FormData(form))
    const bad = {}
    if (!v.name.trim()) bad.name = 'Enter your name'
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) bad.email = 'Enter an email address like name@example.com'
    if (!v.message.trim()) bad.message = 'Write a message'
    setErrors(bad)
    const first = Object.keys(bad)[0]
    if (first) {
      form.elements[first].focus()
      return
    }
    setStatus('sending')
    try {
      const { default: emailjs } = await import('@emailjs/browser')
      await emailjs.send(
        env.VITE_EMAILJS_SERVICE_ID,
        env.VITE_EMAILJS_TEMPLATE_ID,
        { from_name: v.name, from_email: v.email, message: v.message },
        env.VITE_EMAILJS_PUBLIC_KEY,
      )
      form.reset()
      setStatus('sent')
    } catch (err) {
      console.error('EmailJS error:', err)
      setStatus('failed')
    }
  }

  const field = (name, label, props, tag = 'input') => {
    const Tag = tag
    return (
    <label htmlFor={`contact-${name}`}>
      <span>{label}</span>
      <Tag id={`contact-${name}`} name={name} aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `error-${name}` : undefined} {...props} />
      {errors[name] && <em id={`error-${name}`}>{errors[name]}</em>}
    </label>
    )
  }

  return (
    <section className="contact" id="contact">
      <Specimen load={load} field="strain" options={MACRO} label="Close view of the stretched lattice with strain contours" />
      <div className="plate">
        <h2>Working on metamaterials, or need something built?</h2>
        <form onSubmit={submit} noValidate>
          {field('name', 'Name', { type: 'text', autoComplete: 'name' })}
          {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {field('message', 'Message', { rows: 4 }, 'textarea')}
          <button className="button" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send message'}</button>
          <p role="status">
            {status === 'sent' && 'Message sent. I will reply by email.'}
            {status === 'failed' && <>The message was not sent. Try again, or reach me on <a href={LINKS.linkedin}>LinkedIn</a>.</>}
          </p>
        </form>
      </div>
    </section>
  )
}
