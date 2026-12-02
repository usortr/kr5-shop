import { useState, type FormEvent } from 'react';
import { toast } from '../store/toast';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Icon } from '../components/Icon';

const CONTACTS = [
  { icon: 'phone', title: 'Телефон', value: '+7 (495) 120-45-67', note: 'Ежедневно с 9:00 до 21:00', href: 'tel:+74951204567' },
  { icon: 'mail', title: 'Почта', value: 'hello@sprucemarket.ru', note: 'Отвечаем в течение часа', href: 'mailto:hello@sprucemarket.ru' },
  { icon: 'pin', title: 'Пункт выдачи', value: 'Москва, ул. Хвойная, 12', note: 'Ежедневно 10:00–22:00', href: null },
  { icon: 'clock', title: 'Доставка', value: '1–3 дня по России', note: 'Курьером до двери или в пункт выдачи', href: null },
];

const FAQ = [
  {
    question: 'Как быстро доставите заказ?',
    answer: 'По Москве — курьером за 1–3 дня или самовывоз в день заказа. По России доставка занимает 2–5 дней в зависимости от региона. Трек-номер придёт на почту после отправки.',
  },
  {
    question: 'Какие способы оплаты доступны?',
    answer: 'Картами МИР, Visa и Mastercard, через СБП, а также наличными или картой при получении. Онлайн-оплата защищена по протоколу 3-D Secure.',
  },
  {
    question: 'Можно ли вернуть товар?',
    answer: 'Да, в течение 14 дней с момента получения — без объяснения причин, если сохранены товарный вид и комплектация. Деньги возвращаем на карту за 3–5 рабочих дней.',
  },
  {
    question: 'Как действует гарантия?',
    answer: 'На всю технику действует официальная гарантия от 1 до 3 лет в зависимости от товара. При гарантийном случае заберём товар курьером и вернём после ремонта или заменим на новый.',
  },
  {
    question: 'Как применить промокод?',
    answer: 'Введите промокод в корзине в поле «Промокод» и нажмите «Применить» — скидка пересчитается автоматически. Например, SPRUCE10 даёт −10% на первый заказ.',
  },
];

export function ContactsPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = 'Укажите имя (от 2 символов).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Укажите корректную почту.';
    if (message.trim().length < 10) nextErrors.message = 'Сообщение от 10 символов.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setName('');
    setEmail('');
    setMessage('');
    toast.success('Сообщение отправлено — ответим на почту в течение часа');
  };

  return (
    <div className="page">
      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Контакты' }]} />
        <div className="page-head" style={{ paddingBlock: '0 var(--space-lg)' }}>
          <h1 className="page-head__title">Контакты и помощь</h1>
          <p className="page-head__note">Ответим на вопросы о заказах, доставке и гарантии — выберите удобный канал.</p>
        </div>

        <div className="contacts-grid">
          <div style={{ display: 'grid', gap: 'var(--space-xl)' }}>
            <div className="contact-cards">
              {CONTACTS.map((contact) => (
                <div key={contact.title} className="contact-card">
                  <span className="contact-card__icon">
                    <Icon name={contact.icon} />
                  </span>
                  <div>
                    <h2 className="contact-card__title">{contact.title}</h2>
                    <p className="contact-card__value">
                      {contact.href ? <a href={contact.href}>{contact.value}</a> : contact.value}
                      <br />
                      {contact.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <section aria-label="Частые вопросы">
              <h2 className="section__title" style={{ marginBottom: 'var(--space-md)' }}>Частые вопросы</h2>
              <div className="faq">
                {FAQ.map((item, index) => {
                  const open = openFaq === index;
                  return (
                    <div key={item.question} className={`faq__item${open ? ' faq__item--open' : ''}`}>
                      <button
                        type="button"
                        className="faq__question"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? null : index)}
                      >
                        {item.question}
                        <span className="faq__chevron">
                          <Icon name="chevronDown" />
                        </span>
                      </button>
                      {open && <p className="faq__answer">{item.answer}</p>}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <section aria-label="Обратная связь">
            <h2 className="section__title" style={{ marginBottom: 'var(--space-md)' }}>Написать нам</h2>
            <form className="form" onSubmit={submit} noValidate style={{ padding: 'var(--space-lg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-surface)' }}>
              <div className={`form__field${errors.name ? ' form__field--invalid' : ''}`}>
                <label className="form__label" htmlFor="feedback-name">Имя</label>
                <input id="feedback-name" className="form__input" type="text" autoComplete="name" placeholder="Как к вам обращаться"
                  value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} />
                {errors.name && <span className="form__error">{errors.name}</span>}
              </div>
              <div className={`form__field${errors.email ? ' form__field--invalid' : ''}`}>
                <label className="form__label" htmlFor="feedback-email">Почта</label>
                <input id="feedback-email" className="form__input" type="email" autoComplete="email" placeholder="Куда ответить"
                  value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} />
                {errors.email && <span className="form__error">{errors.email}</span>}
              </div>
              <div className={`form__field${errors.message ? ' form__field--invalid' : ''}`}>
                <label className="form__label" htmlFor="feedback-message">Сообщение</label>
                <textarea id="feedback-message" className="form__textarea" maxLength={1500} placeholder="Вопрос о заказе, товаре или сотрудничестве"
                  value={message} onChange={(event) => setMessage(event.target.value)} aria-invalid={Boolean(errors.message)} />
                {errors.message && <span className="form__error">{errors.message}</span>}
              </div>
              <button type="submit" className="button button--primary">
                <Icon name="mail" />
                Отправить сообщение
              </button>
              <p className="form__hint">Отвечаем в течение часа в рабочее время. Для срочных вопросов по заказу — звоните.</p>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}