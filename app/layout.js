// // app/layout.js
// export const metadata = {
//   title: "Dental Voice Front Desk",
//   description: "Dental front-desk assistant with OpenAI Realtime",
// };

// export default function RootLayout({ children }) {
//   return (
//     <html lang="en">
//       <body
//         style={{
//           margin: 0,
//           padding: 0,
//           minHeight: "100vh",
//           background:
//             "linear-gradient(135deg, #e0f2ff 0%, #f7fbff 50%, #e5e7eb 100%)",
//         }}
//       >
//         {children}
//       </body>
//     </html>
//   );
// }
// app/layout.js
export const metadata = {
  title: "Dental Voice Front Desk",
  description: "Dental front-desk assistant with OpenAI Realtime",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #e0f2ff 0%, #f7fbff 50%, #e5e7eb 100%)",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial',
        }}
      >
        {children}
      </body>
    </html>
  );
}
