import { AsciiField } from "./components/AsciiField";
import { ContributionGraph } from "./components/ContributionGraph";
import { Dock } from "./components/Dock";
import { Hud } from "./components/Hud";
import { Icon } from "./components/Icon";
import { avatar, email, githubUser, openSource, skills } from "./content";
import { useTheme } from "./theme";

export default function App() {
  const [theme, toggleTheme] = useTheme();

  return (
    <>
      <AsciiField theme={theme} />

      <main id="top">
        <header className="hero">
          <div>
            <p className="kicker">
              <span className="prompt">rajaryan@delhi:~$</span> graphics programmer<span className="cursor" />
            </p>
            <h1>
              Hi, I'm <em>Rajaryan</em>.
            </h1>
            <p className="lede">
              I work close to the GPU: Vulkan in <a href="#open-source">Mesa</a>, <a href="#open-source">EEVEE and the
              Viewport</a> in Blender, and my own engines, renderers and tools on the side. Mostly C++ and Rust, sometimes
              TypeScript.
            </p>
          </div>
          <img className="avatar" src={avatar} alt="Rajaryan" width={96} height={96} />
        </header>

        <section>
          <h2>About</h2>
          <p>
            I contribute to EEVEE and the Viewport in <a href="https://projects.blender.org/blender/blender">Blender</a>{" "}
            and to the Vulkan side of <a href="https://gitlab.freedesktop.org/mesa/mesa">Mesa</a>. On the side I'm building{" "}
            <a href="https://unhumanengine.xyz">Unhuman Engine</a>, my open-source C++ engine for games and robot simulation,
            built on Vulkan.
          </p>
        </section>

        <section>
          <h2>GitHub Activity</h2>
          <ContributionGraph user={githubUser} />
        </section>

        <section id="open-source">
          <h2>Open Source</h2>
          <ul className="list">
            {openSource.map((item) => (
              <li key={item.name}>
                <a href={item.href}>
                  <span className="badge">
                    <Icon icon={item.icon} />
                  </span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.text}</small>
                  </span>
                  <span className="meta">{item.area}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="blog">
          <h2>Blog</h2>
          <p className="soon">
            <span className="prompt">$</span> ls ~/blog
            <br />
            posts are coming soon<span className="cursor" />
          </p>
        </section>

        <section>
          <h2>Skills</h2>
          <ul className="skills">
            {skills.map((skill) => (
              <li key={skill.name}>
                <Icon icon={skill.icon} />
                {skill.name}
              </li>
            ))}
          </ul>
        </section>

        <footer>
          <span>© 2026 Rajaryan</span>
          <a href={`mailto:${email}`}>{email}</a>
        </footer>
      </main>

      <Hud />
      <Dock theme={theme} onToggleTheme={toggleTheme} />
    </>
  );
}
