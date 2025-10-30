import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import forgotPasswordService from '../../services/forgotPasswordService';
import Toast from './Toast';

const ForgotPassword = () => {
	const [formData, setFormData] = useState({
		email: '',
		currentPassword: '',
		newPassword: '',
		confirmPassword: ''
	});
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState('');
	const [error, setError] = useState('');

	const isValidEmail = (v) => /[^\s@]+@[^\s@]+\.[^\s@]+/.test(v);
	const isStrongPassword = (pwd) => /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pwd);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError('');
		setMessage('');

		if (!isValidEmail(formData.email)) {
			setError('Please enter a valid email');
			return;
		}

		if (!isStrongPassword(formData.newPassword)) {
			setError('Password must be at least 8 characters with uppercase, number, and special character');
			return;
		}

		if (formData.newPassword !== formData.confirmPassword) {
			setError('New passwords do not match');
			return;
		}

		setLoading(true);
		try {
			const result = await forgotPasswordService.resetPassword(formData);
			setMessage('Password updated successfully!');
			setFormData({ email: '', currentPassword: '', newPassword: '', confirmPassword: '' });
		} catch (err) {
			console.error('Password reset error:', err);
			setError(err.message || 'Password reset failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-white text-gray-900 flex items-center justify-center p-6">
			<Toast
				type={error ? 'error' : 'success'}
				message={error || message}
				onClose={() => { setError(''); setMessage(''); }}
			/>
			
			<div className="w-full max-w-md rounded-3xl p-8 border border-gray-200 bg-white shadow-sm">
				<div className="mb-6">
					<Link to="/" className="text-gray-600 hover:text-gray-900 mb-4 inline-block">
						← Back to Home
					</Link>
					<h1 className="text-3xl font-bold mb-2">Reset Password</h1>
					<p className="text-gray-600">Enter your email and current password to set a new password.</p>
				</div>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<label className="block text-gray-700 mb-2">Email</label>
						<input
							type="email"
							value={formData.email}
							onChange={(e) => setFormData({...formData, email: e.target.value})}
							className="w-full px-4 py-3 border rounded-[28px] focus:outline-none focus:ring-2 focus:ring-amber-400"
							placeholder="Enter your email"
							required
						/>
					</div>

					<div>
						<label className="block text-gray-700 mb-2">Current Password</label>
						<input
							type="password"
							value={formData.currentPassword}
							onChange={(e) => setFormData({...formData, currentPassword: e.target.value})}
							className="w-full px-4 py-3 border rounded-[28px] focus:outline-none focus:ring-2 focus:ring-amber-400"
							placeholder="Enter current password"
							required
						/>
					</div>

					<div>
						<label className="block text-gray-700 mb-2">New Password</label>
						<input
							type="password"
							value={formData.newPassword}
							onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
							className="w-full px-4 py-3 border rounded-[28px] focus:outline-none focus:ring-2 focus:ring-amber-400"
							placeholder="Enter new password"
							required
						/>
					</div>

					<div>
						<label className="block text-gray-700 mb-2">Confirm New Password</label>
						<input
							type="password"
							value={formData.confirmPassword}
							onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
							className="w-full px-4 py-3 border rounded-[28px] focus:outline-none focus:ring-2 focus:ring-amber-400"
							placeholder="Confirm new password"
							required
						/>
					</div>

					<button
						type="submit"
						disabled={loading}
						className="w-full bg-yellow-400 text-white py-3 rounded-[28px] font-semibold hover:bg-yellow-500 disabled:opacity-50"
					>
						{loading ? 'Updating...' : 'Update Password'}
					</button>
				</form>
			</div>
		</div>
	);
};

export default ForgotPassword; 