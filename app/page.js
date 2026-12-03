import BookingForm from "../components/BookingForm.js";
import { clinic, services, doctors, hours } from "../lib/clinic.js";
import { openStatus } from "../lib/hours.js";

// Re-render at most once a minute so "Open now" stays true without shipping client JS.
export const revalidate = 60;

export default function HomePage() {
  const status = openStatus();
  return (
    <>
      <div className="wrap" style={{ paddingBlock: 0 }}>
        <header className="topbar">
          <div className="brand">{clinic.name}</div>
          <nav className="nav" aria-label="Main">
            <a href="#services">Services</a>
            <a href="#doctors">Doctors</a>
            <a href="#hours">Hours</a>
            <a href="#book">Book</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>

        <div className="hero">
          <div>
            <span className="label">General practice for the whole family</span>
            <h1 className="serif">
              Care that feels <em>close to home.</em>
            </h1>
            <p className="lede">
              Checkups, vaccinations, lab tests and everyday illness, seen by doctors who know your name.
              Walk in during opening hours or book ahead.
            </p>
            <div className="actions">
              <a className="btn" href="#book">Book an appointment</a>
              <a className="btn ghost" href="#services">See our services</a>
            </div>
          </div>

          <aside className="hero-card" aria-label="Today at the clinic">
            <div className={`status${status.open ? "" : " closed"}`}>
              <span className="dot" aria-hidden="true" /> {status.headline}
            </div>
            <h3>Today at the clinic</h3>
            <dl>
              <dt>Hours</dt>
              <dd>{status.todayHours}</dd>
              <dt>Walk-ins</dt>
              <dd>{status.walkIns}</dd>
              <dt>Emergency</dt>
              <dd>Call {clinic.emergencyNumber} or go to the nearest hospital</dd>
            </dl>
          </aside>
        </div>
      </div>

      <section id="services">
        <div className="wrap">
          <span className="label">Services</span>
          <h2 className="serif">What we help with</h2>
          <p className="lede">Routine care and the things that come up in between.</p>
          <div className="grid three" style={{ marginTop: 32 }}>
            {services.map((service) => (
              <article className="card" key={service.id}>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="doctors">
        <div className="wrap">
          <span className="label">Our doctors</span>
          <h2 className="serif">Meet the team</h2>
          <div className="grid two" style={{ marginTop: 32 }}>
            {doctors.map((doctor) => (
              <article className="card doctor" key={doctor.id}>
                <div className="avatar" aria-hidden="true">
                  {doctor.initials}
                </div>
                <div>
                  <h3>{doctor.name}</h3>
                  <small>
                    {doctor.specialty} · {doctor.experienceYears} years experience
                  </small>
                  <p>{doctor.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="hours">
        <div className="wrap split">
          <div>
            <span className="label">Opening hours</span>
            <h2 className="serif">When you can visit</h2>
            <p className="lede">
              We are open six days a week. Sunday is closed except for vaccination days, which we announce in advance.
            </p>
          </div>
          <div className="table-wrap">
            <table className="hours" aria-label="Opening hours">
              <tbody>
                {hours.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="book">
        <div className="wrap split">
          <div>
            <span className="label">Book an appointment</span>
            <h2 className="serif">Request a visit</h2>
            <p className="lede">
              Tell us who is coming and what it is about. We will confirm by phone within the same working day.
            </p>
          </div>
          <BookingForm />
        </div>
      </section>

      <section id="contact">
        <div className="wrap split">
          <div>
            <span className="label">Contact</span>
            <h2 className="serif">Find us</h2>
            <p className="lede">{clinic.address}</p>
            <p>
              <strong>Phone:</strong> {clinic.phone}
            </p>
            <p>
              <strong>WhatsApp:</strong> {clinic.whatsapp}
            </p>
          </div>
          <div className="card">
            <h3>Before you come</h3>
            <p>
              Bring your CNIC or family card, any previous reports, and a list of medicines you take. Walk-ins are
              seen in order of arrival.
            </p>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap flush">
          © {new Date().getFullYear()} {clinic.name}. Information on this page is general and does not replace advice
          from your doctor. In an emergency, call {clinic.emergencyNumber}.
        </div>
      </footer>
    </>
  );
}
