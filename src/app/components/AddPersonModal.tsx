"use client";

import { addPerson } from "@/lib/actions";
import { Modal } from "./Modal";
import { PersonForm } from "./PersonForm";

export function AddPersonModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Add someone" widthClass="max-w-xl">
      <PersonForm
        onSubmit={addPerson}
        onDone={onClose}
        onCancel={onClose}
        submitLabel="Add"
      />
    </Modal>
  );
}
