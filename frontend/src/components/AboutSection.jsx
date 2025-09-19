import { useState } from "react";

const AboutSection = ({ userData, isOwnProfile, onSave }) => {
	const [isEditing, setIsEditing] = useState(false);
	const [about, setAbout] = useState(userData.about || "");

	const handleSave = () => {
		setIsEditing(false);
		onSave({ about });
	};

	const handleCancel = () => {
		setAbout(userData.about || ""); // Reset to original
		setIsEditing(false);
	};

	// Always show the display or edit view
	const renderContent = () => {
		if (isOwnProfile && isEditing) {
			return (
				<>
					<textarea
						value={about}
						onChange={(e) => setAbout(e.target.value)}
						className='w-full p-2 border rounded'
						rows='4'
						placeholder='Tell us about yourself with contact info...'
					/>
					<div className='mt-2 flex gap-2'>
						<button
							onClick={handleSave}
							className='bg-primary text-white py-2 px-4 rounded hover:bg-primary-dark transition duration-300'
							disabled={!about.trim()} // Optional: disable if empty
						>
							Save
						</button>
						<button
							onClick={handleCancel}
							className='text-gray-500 hover:text-gray-700 transition duration-300'
						>
							Cancel
						</button>
					</div>
				</>
			);
		}

		// Display view (for both own and others)
		return (
			<>
				{about.trim() ? (
					<p className='text-gray-700 leading-relaxed'>{about}</p> 
				) : (
					<p className='text-gray-500 italic'>No about section yet.</p>
				)}
				{isOwnProfile && (
					<button
						onClick={() => setIsEditing(true)}
						className='mt-2 text-primary hover:text-primary-dark transition duration-300'
					>
						Edit
					</button>
				)}
			</>
		);
	};

	return (
		<div className='bg-white shadow rounded-lg p-6 mb-6'>
			<h2 className='text-xl font-semibold mb-4'>About & Contact</h2>
			{renderContent()}
		</div>
	);
};

export default AboutSection;