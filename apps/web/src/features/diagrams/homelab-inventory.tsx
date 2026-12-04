"use client";

import { useEffect, useId, useRef, useState } from "react";
import { bridges, guests, physicalInventory } from "../../content/homelab";

function showMachine(id: string, focus: boolean) {
  const card = document.getElementById(`inventory-${id}`);
  if (!(card instanceof HTMLDetailsElement)) return;
  card.open = true;
  if (focus) card.querySelector("summary")?.focus({ preventScroll: true });
  card.scrollIntoView({ block: "nearest" });
}

export function HomelabInventory() {
  const id = useId();
  const grid = useRef<HTMLDivElement>(null);
  const [machine, setMachine] = useState("");
  useEffect(() => {
    function followInventoryLink() {
      const hash = window.location.hash;
      if (hash.startsWith("#inventory-"))
        showMachine(hash.slice("#inventory-".length), false);
    }
    function repeatInventoryLink(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>(
        'a[href^="#inventory-"]',
      );
      if (link?.hash === window.location.hash) followInventoryLink();
    }
    followInventoryLink();
    window.addEventListener("hashchange", followInventoryLink);
    document.addEventListener("click", repeatInventoryLink);
    return () => {
      window.removeEventListener("hashchange", followInventoryLink);
      document.removeEventListener("click", repeatInventoryLink);
    };
  }, []);

  return (
    <div className="inventory">
      <div className="diagram-focus">
        <label htmlFor={id}>Find a machine and its services</label>
        <select
          id={id}
          value={machine}
          onChange={(event) => {
            const nextMachine = event.target.value;
            setMachine(nextMachine);
            if (nextMachine) showMachine(nextMachine, true);
            else
              grid.current
                ?.querySelectorAll<HTMLDetailsElement>("details[open]")
                .forEach((card) => {
                  card.open = false;
                });
          }}
        >
          <option value="">
            {machine ? "Close selected guest" : "Choose a guest"}
          </option>
          {guests.map(({ id, name }) => (
            <option key={id} value={id}>
              {id} · {name}
            </option>
          ))}
        </select>
      </div>
      <div className="inventory-grid" ref={grid}>
        {guests.map((guest) => (
          <details
            className="inventory-card"
            id={`inventory-${guest.id}`}
            name={`guest-inventory-${id}`}
            key={guest.id}
            onToggle={(event) => {
              if (event.currentTarget.open) setMachine(guest.id);
              else
                setMachine((current) => (current === guest.id ? "" : current));
            }}
          >
            <summary>
              <strong>
                {guest.type === "LXC" ? "CT" : "VM"} {guest.id.slice(3)} ·{" "}
                {guest.name}
              </strong>
              <span>
                {guest.os} · {guest.type}
              </span>
              <span>
                {guest.bridges.join(" · ")} · {guest.runtime}
              </span>
            </summary>
            <div className="inventory-card-body">
              <p>{guest.note}</p>
              {guest.id === "vm-104" && (
                <ul aria-label="OPNsense VM 104 interfaces">
                  {guest.bridges.map((bridge) => (
                    <li key={bridge}>
                      {bridges[bridge].nic} · {bridge}
                    </li>
                  ))}
                </ul>
              )}
              <ul
                className="inventory-services"
                aria-label={`Recorded contents of ${guest.name}`}
              >
                {guest.services.map((service) => (
                  <li key={service.id}>
                    <strong>{service.label}</strong>
                    <small>
                      {service.state}
                      {service.kind === "runtime" || service.kind === "storage"
                        ? ` · ${service.kind}`
                        : ""}
                    </small>
                  </li>
                ))}
              </ul>
              <a href={`#topology-${guest.id}`}>Locate in Proxmox topology</a>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

export function PhysicalInventory() {
  return (
    <div className="inventory-grid physical-inventory">
      <details className="inventory-card">
        <summary>
          <strong>Home network equipment</strong>
        </summary>
        <dl className="inventory-card-body">
          {physicalInventory.map(([name, detail]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
