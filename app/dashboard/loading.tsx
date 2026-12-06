import LoadingSpinner from "@/components/LoadingSpinner";

// Shown automatically by Next.js while this route waits for the database
export default function Loading() {
  return <LoadingSpinner message="Loading your dashboard..." />;
}
