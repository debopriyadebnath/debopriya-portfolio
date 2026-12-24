import Image from "next/image";
import { Bracelet } from "@/components/Bracelet";
import { ClipButton } from "@/components/ClipButton";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Story } from "@/components/Story";
import { Work } from "@/components/Work";
import { moments } from "@/lib/charms";
import { contact, polishing, skills } from "@/lib/site";

const social = [
  ["LinkedIn", contact.linkedin],
  ["GitHub", contact.github],
  ["Instagram", contact.instagram],
  ["Email", contact.email && `mailto:${contact.email}`],
].filter(([, href]) => href);

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <section className="about" id="about">
          <div className="wrap">
            <div className="about-text">
              <div>
                <h2>Part coder.<br />Part everything.<br />Still becoming.</h2>
                <p>
                  I enjoy working across the stack: shaping an interface, connecting it to an API, thinking through data
                  and figuring out why something isn’t working. I’m especially interested in full-stack development and
                  applied AI.
                </p>
                <p>
                  Outside the editor I like documenting ordinary days. Creativity keeps me observant, and I bring that
                  same curiosity into the things I build.
                </p>
              </div>
              <div className="locket">
                <Image src="/debopriya-profile.png" alt="Debopriya Debnath smiling outdoors" width={489} height={869} sizes="380px" />
              </div>
            </div>
          </div>
        </section>

        <Story />
        <Work />

        <section className="little" id="moments">
          <div className="wrap">
            <div className="heading">
              <h2>Little things I romanticise.</h2>
              <p>Four more charms, for the days with no commits. Clip on any that feel like you.</p>
            </div>
            <ul className="moments">
              {moments.map((moment) => (
                <li key={moment.id}>
                  <Image src={`/charms/${moment.id}.png`} alt="" width={224} height={280} />
                  <h3>{moment.name}</h3>
                  <p>{moment.note}</p>
                  <ClipButton id={moment.id} name={moment.name} />
                </li>
              ))}
            </ul>
            <p className="aside">Collecting moments, not just milestones ♡</p>
          </div>
        </section>

        <section className="toolkit" id="skills">
          <div className="wrap">
            <div className="heading">
              <h2>The stuff under the hood.</h2>
              <p>A growing toolkit. I care more about understanding how things work than collecting logos.</p>
            </div>
            <dl className="skills">
              {skills.map(([group, items]) => (
                <div key={group}>
                  <dt>{group}</dt>
                  <dd>{items.map((item) => <span key={item}>{item}</span>)}</dd>
                </div>
              ))}
            </dl>
            <h3 className="polishing-title">Still polishing</h3>
            <ul className="polishing">
              {polishing.map((item) => (
                <li key={item.title}><strong>{item.title}</strong>{item.note}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="finale" id="bracelet">
          <Bracelet />
          <div className="wrap contact" id="contact">
            <h2>Let’s make something matter.</h2>
            <div>
              <p>I’m open to software internships, collaborations and conversations about building useful things.</p>
              <ul className="social">
                {social.map(([label, href]) => (
                  <li key={label}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>
                ))}
              </ul>
            </div>
          </div>
          <footer className="wrap footer">
            <span>Debopriya Debnath, 2026</span>
            <span>Made with curiosity and a little bit of pink ♡</span>
            <a href="#top">Back to top</a>
          </footer>
        </section>
      </main>
    </>
  );
}
