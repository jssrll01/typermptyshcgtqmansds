import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Page from '../components/Page';
import { EmptyState } from '../components/ui/Misc';
import { NotFoundSkeleton } from '../components/skeletons';

export default function NotFound() {
  return (
    <Page skeleton={<NotFoundSkeleton />}>
      <EmptyState icon={Compass} title="Page not found" text="That page does not exist or has moved."
        action={<Link to="/" className="btn btn-primary">Back to home</Link>} />
    </Page>
  );
}
