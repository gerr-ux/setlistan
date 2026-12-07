'use client';

// Tombol submit dengan dialog konfirmasi (untuk aksi hapus)
export default function ConfirmButton({ message, children, className = 'btn btn-danger btn-sm', ...props }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      {...props}
    >
      {children}
    </button>
  );
}
