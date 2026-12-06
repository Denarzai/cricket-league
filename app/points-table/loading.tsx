import LoadingSpinner from "@/components/LoadingSpinner";

// Shown automatically by Next.js while this route waits for the database
export default function Loading() {
  return <LoadingSpinner message="Working out the table..." />;
}
