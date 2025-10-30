import React from 'react';

const Toast = ({ type = 'success', message = '', onClose }) => {
	if (!message) return null;

	const isError = type === 'error';
	const iconClasses = isError ? 'text-red-600' : 'text-green-600';
	const barClasses = isError ? 'bg-red-500' : 'bg-green-500';
	const roleAttr = isError ? 'alert' : 'status';

	return (
		<div className="fixed top-6 right-6 z-50" role={roleAttr} aria-live={isError ? 'assertive' : 'polite'}>
			<div className="pointer-events-auto w-80 max-w-[22rem] rounded-lg border border-gray-200 bg-white shadow-lg ring-1 ring-black/5">
				<div className="p-3 pl-3 flex items-start gap-3">
					<div className={`shrink-0 ${iconClasses}`} aria-hidden="true">
						{isError ? (
							<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
								<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-5a1 1 0 112 0 1 1 0 01-2 0zm1-7a1 1 0 00-1 1v4a1 1 0 102 0V7a1 1 0 00-1-1z" clipRule="evenodd" />
							</svg>
						) : (
							<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
								<path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414 0L9 11.586 6.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l7-7a1 1 0 000-1.414z" clipRule="evenodd" />
							</svg>
						)}
					</div>
					<div className="flex-1 text-sm text-gray-900 leading-5">
						{message}
					</div>
					<button
						type="button"
						className="shrink-0 text-gray-400 hover:text-gray-600"
						aria-label="Close notification"
						onClick={onClose}
					>
						<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
							<path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
						</svg>
					</button>
				</div>
				<div className={`h-1 ${barClasses} rounded-b-lg`} />
			</div>
		</div>
	);
};

export default Toast; 