import { useGetUserProfile } from "../settings.services"

const Profile = () => {
  const { data: userProfile } = useGetUserProfile()

  return (
    <div>
      <h1>Profile</h1>
      {userProfile ? (
        <div>
          <p>Email: {userProfile.email}</p>
          <p>Name: {userProfile.name}</p>
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  )
}

export default Profile