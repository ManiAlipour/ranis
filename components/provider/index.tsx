import Header from '../layouts/Header';

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}

export default Providers;
