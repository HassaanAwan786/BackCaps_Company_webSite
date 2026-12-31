import { ROLES } from "./content";

export function WhatIDo() {
  return (
    <section id="whatido" data-stop="whatido" className="hr-stop hr-wide">
      <div className="hr-copy">
        <h2>Two roles, one person</h2>
        <div className="hr-roles">
          {ROLES.map((role) => (
            <div key={role.title}>
              <h3>{role.title}</h3>
              <dl>
                {role.items.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
