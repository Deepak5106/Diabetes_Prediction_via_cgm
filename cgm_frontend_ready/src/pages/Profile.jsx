import React from "react";

export default function Profile() {
  return (
    <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
      <h2 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">User Profile</h2>
      <div className="mt-3 text-sm text-[color:var(--muted)]">
        Manage user metadata, contact details, and device connections here.
      </div>
    </div>
  );
}





// import React from 'react';
// // The useNavigate hook is from react-router-dom and is imported correctly.
// import { useNavigate } from 'react-router-dom';

// // Simple SVG icons for visual flair
// const MailIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
// const PhoneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>;


// export default function Profile() {
//   // --- HIGHLIGHT: Access Clerk hooks and components from the global `window` object ---
//   // This is the correct way to use a library loaded via a <script> tag.
//   if (!window.ClerkReact) {
//     return (
//         <div className="glass-card rounded-2xl p-6 text-center text-red-500">
//             Clerk authentication script has not loaded. Please check your internet connection and the script tag in your index.html.
//         </div>
//     );
//   }
//   const { useUser, UserButton, useClerk } = window.ClerkReact;

//   // The rest of the component logic remains the same
//   const { isLoaded, isSignedIn, user } = useUser();
//   const { signOut } = useClerk();
//   const navigate = useNavigate();

//   if (!isLoaded || !isSignedIn) {
//     return (
//         <div className="glass-card rounded-2xl p-6 text-center text-gray-500">
//             Loading user profile...
//         </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
//         <div className="flex items-center space-x-4">
//           <UserButton afterSignOutUrl="/"/>
//           <div>
//             <h2 className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
//               {user.fullName}
//             </h2>
//             <p className="text-sm text-gray-500 dark:text-gray-400">
//               Manage your profile and account settings.
//             </p>
//           </div>
//         </div>
//       </div>
      
//       <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
//         <h3 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Contact Information</h3>
//         <div className="space-y-3">
//           {user.emailAddresses.map((email) => (
//             <div key={email.id} className="flex items-center gap-3 p-2 bg-gray-500/5 rounded-lg">
//               <MailIcon />
//               <span className="text-sm text-gray-700 dark:text-gray-300">{email.emailAddress}</span>
//               {user.primaryEmailAddressId === email.id && (
//                   <span className="ml-auto text-xs bg-cyan-100 text-cyan-800 font-semibold px-2 py-0.5 rounded-full">Primary</span>
//               )}
//             </div>
//           ))}
//           {user.phoneNumbers.map((phone) => (
//             <div key={phone.id} className="flex items-center gap-3 p-2 bg-gray-500/5 rounded-lg">
//               <PhoneIcon />
//               <span className="text-sm text-gray-700 dark:text-gray-300">{phone.phoneNumber}</span>
//                {user.primaryPhoneNumberId === phone.id && (
//                   <span className="ml-auto text-xs bg-cyan-100 text-cyan-800 font-semibold px-2 py-0.5 rounded-full">Primary</span>
//               )}
//             </div>
//           ))}
//         </div>
//       </div>

//       <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
//          <h3 className="text-xl font-semibold mb-2 text-cyan-600 dark:text-cyan-400">Account Management</h3>
//          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
//              To manage your password, multi-factor authentication, or connected accounts, click your profile picture.
//          </p>
//          <button 
//             onClick={() => signOut(() => navigate('/'))}
//             className="w-full p-3 rounded-xl font-semibold bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-400 hover:to-orange-400 transition-all text-white shadow-lg"
//          >
//             Sign Out
//          </button>
//       </div>
//     </div>
//   );
// }

