import Form from "../../Components/Form/Form";
import DefaultLayout from "../../Layouts/DefaultLayout/DefaultLayout";

function Home() {
  return (
    <DefaultLayout>
      <div className="mx-auto flex w-full max-w-5xl flex-1 items-center py-8 sm:py-12">
        <Form />
      </div>
    </DefaultLayout>
  );
}
export default Home;
