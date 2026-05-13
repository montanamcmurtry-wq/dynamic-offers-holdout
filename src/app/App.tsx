import { RouterProvider } from 'react-router';
import { TooltipProvider } from '@/app/components/ui/tooltip';
import { router } from './routes';

export function App() {
  return (
    <TooltipProvider>
      <RouterProvider router={router} />
    </TooltipProvider>
  )
}

export default App
