import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { buttonStyles } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Feedback'

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Página não encontrada"
      description="O endereço que você acessou não existe no RunTrack."
      action={
        <Link to="/corridas" className={buttonStyles('primary')}>
          Ir para as corridas
        </Link>
      }
    />
  )
}
