
"use client";


type AddLeadButtonProps = {
  onAddLead: () => void;
};

export default function AddLeadButton({
  onAddLead,
}: AddLeadButtonProps) {
  return (
    <button
      onClick={onAddLead}
      className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500"
    >
      Add Lead
    </button>
  );
}
