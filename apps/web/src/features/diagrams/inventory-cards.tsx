"use client";

import { followGuestLinks } from "./guest-links";
import { useEffect, useId, useRef, useState } from "react";
import type { InventoryCard } from "../../content/homelab";

function showMachine(id: string, focus: boolean) {
  const card = document.getElementById(`inventory-${id}`);
  if (!(card instanceof HTMLDetailsElement)) return;
  card.open = true;
  if (focus) card.querySelector("summary")?.focus({ preventScroll: true });
  card.scrollIntoView({ block: "nearest" });
}

export function InventoryCards({
  guests,
}: {
  guests: readonly InventoryCard[];
}) {
  const id = useId();
  const grid = useRef<HTMLDivElement>(null);
  const [machine, setMachine] = useState("");
  useEffect(
    () => followGuestLinks("inventory", (guest) => showMachine(guest, false)),
    [],
  );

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
              {name}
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
              <strong>{guest.name}</strong>
              <span>
                {guest.os} · {guest.type}
              </span>
              <span>{guest.networks.join(" · ")}</span>
            </summary>
            <div className="inventory-card-body">
              <p>{guest.runtime}</p>
              <ul
                className="inventory-services"
                aria-label={`Services on ${guest.name}`}
              >
                {guest.services.map((service) => (
                  <li key={service.label}>
                    <strong>{service.label}</strong> · {service.state}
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
