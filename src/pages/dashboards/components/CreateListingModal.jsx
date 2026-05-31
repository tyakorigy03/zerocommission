import React from 'react';
import { Modal } from './DashboardComponents';
import CreateListingForm from '../../../components/forms/CreateListingForm';
import { useUser } from '../../../context/UserContext';

export default function CreateListingModal({ isOpen, onClose, onSuccess }) {
    const { user } = useUser();

    const [isSubmitting, setIsSubmitting] = React.useState(false);
    
    // Logic duplicate from form to show correct button text
    const isApproved = user?.role === 'admin' || user?.role === 'superadmin';

    const handleSuccess = (data) => {
        if (data.isApproved) {
            alert("Listing Added Successfully!");
        } else {
            alert("Listing Submitted for Approval!");
        }
        if (onSuccess) onSuccess();
        onClose();
    };

    const footer = (
        <>
            <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors uppercase tracking-wider disabled:opacity-50"
            >
                Cancel
            </button>
            <button
                type="submit"
                form="create-listing-form"
                disabled={isSubmitting}
                className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-lg shadow-slate-900/20 transition-all transform active:scale-95 uppercase tracking-wider disabled:opacity-50"
            >
                {isSubmitting ? 'Processing...' : (isApproved ? 'Publish Listing' : 'Submit for Review')}
            </button>
        </>
    );

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Add New Property"
            size="3xl"
            footer={footer}
        >
            <CreateListingForm
                onSuccess={handleSuccess}
                onCancel={onClose}
                isModal={true}
                onLoadingChange={setIsSubmitting}
            />
        </Modal>
    );
}
