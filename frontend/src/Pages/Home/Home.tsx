import Form from "../../Components/Form/Form";
import DefaultLayout from "../../Layouts/DefaultLayout/DefaultLayout";

function Home() {
  return (
    <DefaultLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-10rem)] w-full max-w-5xl items-center py-12 sm:py-16">
        <Form />
      </div>
    </DefaultLayout>
  );
}
export default Home;
