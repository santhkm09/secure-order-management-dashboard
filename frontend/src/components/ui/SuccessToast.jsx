export default function SuccessToast({ message }) {
  if (!message) return null;
  return <p className="toast-success">{message}</p>;
}
