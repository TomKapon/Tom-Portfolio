import {
  auditedOn,
  guests,
  inventoryCard,
  physicalInventory,
} from "../../content/homelab";
import { InventoryCards } from "./inventory-cards";

export function HomelabInventory() {
  return (
    <>
      <p>
        Snapshot from {auditedOn}. Open a machine to see which services I
        checked and which I only recorded.
      </p>
      <InventoryCards guests={guests.map(inventoryCard)} />
    </>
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
