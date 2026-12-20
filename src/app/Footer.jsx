import { useId, useRef, useState } from 'react'
import './footer.css'

const message =
  'Здравствуйте! Хотим обсудить поставки для нашего заведения. Расскажите, пожалуйста, об условиях сотрудничества.'
const ios =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

function Phone() {
  return <a href="tel:+79038475336">+7 (903) 847-53-36</a>
}

function FooterDialog({ label, title = label, children, onClose }) {
  const dialog = useRef(null)
  const titleId = useId()
  return (
    <>
      <button type="button" onClick={() => dialog.current.showModal()}>
        {label}
      </button>
      <dialog
        ref={dialog}
        className="footer-dialog"
        aria-labelledby={titleId}
        onClose={onClose}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <button
            type="button"
            className="footer-close"
            aria-label="Закрыть"
            onClick={() => dialog.current.close()}
          >
            ×
          </button>
          <h2 id={titleId}>{title}</h2>
          {children}
        </div>
      </dialog>
    </>
  )
}

function Messenger() {
  const field = useRef(null)
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setStatus('Текст скопирован')
    } catch {
      field.current.focus()
      field.current.select()
      setStatus('Скопируйте выделенный текст сообщения')
    }
  }
  return (
    <FooterDialog
      label="Мессенджер"
      title="Обсудить сотрудничество"
      onClose={() => setStatus('')}
    >
      <p>
        Позвоните в ателье по номеру <Phone /> или отправьте сообщение.
        Укажите название заведения и адрес доставки.
      </p>
      <textarea
        ref={field}
        aria-label="Текст сообщения"
        rows={4}
        readOnly
        value={message}
      />
      <div className="footer-options">
        <button type="button" onClick={copy}>Скопировать текст</button>
        <a
          className="footer-action"
          href={`sms:+79038475336${ios ? '&' : '?'}body=${encodeURIComponent(message)}`}
        >
          Открыть SMS
        </a>
      </div>
      <p role="status">{status}</p>
    </FooterDialog>
  )
}

export default function Footer({ open }) {
  return (
    <footer className="atelier-footer">
      <div className="footer-wrap">
        <div className="footer-intro">
          <div>
            <h2>Давайте <span>начнём</span></h2>
            <p>Привезём образцы бесплатно — расскажите, что продаёте.</p>
          </div>
          <button
            type="button"
            className="footer-action"
            onClick={() => open('tasting')}
          >
            Заказать бесплатную дегустацию <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="footer-columns">
          <div>
            <a className="footer-brand" href="index.html">
              Кондитерское <span>ателье</span>
            </a>
            <p>
              Десерты и выпечка для кофеен,<br />
              ресторанов и сетей.<br />
              С 2015 года — только для бизнеса.
            </p>
          </div>
          <nav aria-label="Разделы сайта">
            <p>Разделы</p>
            <a href="shop.html">Каталог</a>
            <a href="shop.html?production">Производство</a>
            <a href="cooperation.html">Сотрудничество</a>
            <a href="index.html#partners">Для сетей</a>
            <a href="cooperation.html#docs">Документы</a>
          </nav>
          <div>
            <p>Связь</p>
            <Phone />
            <Messenger />
            <button type="button" onClick={() => open('question')}>
              Задать вопрос
            </button>
            <button type="button" onClick={() => open('chain')}>
              Обсудить сотрудничество
            </button>
          </div>
          <div>
            <p>Где мы</p>
            <span>Нижний Новгород</span>
          </div>
        </div>
        <div className="footer-base">
          <span>© Кондитерское ателье · с 2015</span>
          <FooterDialog label="Политика обработки персональных данных">
            <p>
              Выбранные для дегустации позиции сохраняются в этом браузере.
              Чтобы удалить список, уберите все позиции из набора или очистите
              данные сайта в настройках браузера.
            </p>
            <p>
              Кнопка «Скопировать текст» помещает сообщение в буфер обмена.
              «Открыть SMS» открывает черновик в приложении для сообщений.
              Вы сами решаете, что написать и когда отправить сообщение.
            </p>
            <p>
              При звонке или отправке SMS ателье получит ваш номер телефона,
              а при отправке SMS также текст сообщения. Для связи с ателье
              позвоните по номеру <Phone />.
            </p>
          </FooterDialog>
          <a href="#">Наверх ↑</a>
        </div>
      </div>
    </footer>
  )
}
