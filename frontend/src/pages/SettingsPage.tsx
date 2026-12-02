import { LocationsSection } from '../components/settings/LocationsSection'
import { PreferencesSection } from '../components/settings/PreferencesSection'
import { ProfileSection } from '../components/settings/ProfileSection'

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <ProfileSection />
      <PreferencesSection />
      <LocationsSection />
    </div>
  )
}
