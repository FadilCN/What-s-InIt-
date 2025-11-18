import React from 'react';
import myImage from './image.jpg';
import { useState } from "react";
import axios from "axios";

function App() {

    const [text, setText] = useState("");
    const [list, setList] = useState([]);
    const [result, setResult] = useState(null);
    const [form, setForm] = useState({
        ingredients: [],
        difficulty: "Any",
        cuisine: "Any",
        meal_type: "Any",
        servings: 1,
        is_vegetarian:false,
        allergies: "No Allergies",
        cooking_time:"Any",
        tags:"nothing"
    });
    const [image,setImage] = useState({});
    const [search,setSearch] = useState({});

    const addItem = () => {
        if (text.trim()) {
            const items = text.split(/[, ]+/);
            setList([...list, ...items]);
            setText("");
        }
    };
    const [status, setStatus] = useState(1);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            addItem();
        }
    };

    const getResult = () => {
        setStatus(2)

        axios.get('http://127.0.0.1:8000/Gemni')
            .then(res => {
                setResult(res.data);
                setStatus(3)

                axios.get(`http://127.0.0.1:8000/img?q=${res.data.title}`)
                    .then(imgRes => {
                        setSearch(imgRes.data);
                    })
                    .catch(err => {
                        console.error("Error fetching image:", err);
                    });

            })
            .catch(err => {
                console.error("Error fetching results:", err);
            });



    }



    const handleForm = (e) => {
        e.preventDefault();

        const updated = {...form , ingredients:list};

        axios.post('http://127.0.0.1:8000/parameters', updated)
            .then(() => {

                getResult();
            })
            .catch((err) => {
                console.error("Error sending data:", err);
            });


}

    const detectImage = () => {
        axios.get('http://127.0.0.1:8000/yolo')
            .then(res => {
                setList(res.data);
                console.log("Ingredients from YOLO:", res.data);
            })
            .catch(err => {
                console.error("Error fetching YOLO results:", err);
            });
    }


    const handleImage = (e) => {

        const file = e.target.files[0];
        if (file) {

            setImage(file);

            const formData = new FormData();

            formData.append('file', file);

            axios.post('http://127.0.0.1:8000/upload', formData, {

            })
                .then(response => {
                    console.log("File uploaded successfully:", response.data);
                    detectImage();
                })
                .catch(err => {
                    console.error("Error uploading file:", err);
                });
        }
    }

    return (
        <>

            <div className="grid grid-rows-[50vh_1fr] bg-[#E3F1E3]   min-h-screen">


                <div className="grid grid-cols-[45%_55%] bg-gradient-to-b from-white to-[#E3F1E3] pl-40 ">
                    <div>
                        <div className="font-bold text-5xl pt-10 pl-5">
                            <span className="text-[#4CAF50]">What’s</span> InIt!
                        </div>
                        <div className="text-4xl p-5 font-bold mt-10 ">
                            Not sure what to cook? Take a quick photo of your ingredients and
                            we’ll do the thinking.
                        </div>
                        <div className="text-sm p-5 font-medium text-gray-700 mt-2 ">
                            Snap your ingredients, and we’ll spin them into tasty,
                            ready-to-cook meal ideas in seconds
                        </div>
                        <div className="grid grid-cols-[27%_2%_55%] gap-2 pl-5 mt-7">
                            <div>
                                <input
                                    type="file"
                                    id="filePicker"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImage}
                                />
                                <button
                                    onClick={() => document.getElementById("filePicker").click()}
                                    className="w-full h-11 inline-flex items-center gap-x-2 align-middle justify-center font-medium rounded-xl bg-[#4CAF50] text-white hover:bg-green-700"
                                >
                                    Upload a photo
                                </button>
                            </div>
                            <div className="flex items-center text-sm text-gray-600"> or </div>
                            <div>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        placeholder="Type the ingredients"
                                        value={text}
                                        className="py-3 px-4 w-full rounded-xl border bg-white border-none focus:outline-none focus:ring-none"
                                        onChange={(e) => setText(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                    />
                                    <button
                                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#4CAF50] text-white hover:bg-green-700 text-xl "
                                        onClick={addItem}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="h-full w-full">
                        <img
                            src={myImage}
                            alt="Ingredients"
                            className="w-full h-full object-cover  [mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)] "
                        />
                    </div>
                </div>


                <div className=" flex  -translate-y-10 justify-center  font-sans">

                    <div className="grid grid-rows-auto bg-white rounded-md w-full max-w-400 h-full shadow-2xl overflow-hidden">

                        <form onSubmit = {handleForm}>
                            <div className="grid grid-cols-6 px-10 w-full">

                                <div className="col-span-2 py-5 px-3 ">
                                    <h2 className="text-sm mb-1 text-[#173017] font-semibold">
                                        Ingredients
                                    </h2>
                                    <div
                                        className=" flex flex-wrap gap-2 p-3 w-full h-32 bg-[#F9FCF9] border-gray-200 border-1 rounded-lg text-sm overflow-y-auto"
                                    >
                                        {list.map((item, key) => (
                                            <div
                                                key={key}
                                                className="flex items-center bg-[#4CAF50] text-white font-medium h-8 px-3 py-1 rounded-full "
                                            >
                                                {item}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="py-5 px-3 flex flex-col gap-4">
                                    <div>
                                        <h2 className="text-sm mb-1 text-[#173017] font-semibold">
                                            Difficulty
                                        </h2>
                                        <select
                                            className="py-2.5 px-4 w-full rounded-lg border-gray-200 border-1 bg-[#F9FCF9]  focus:outline-none text-sm text-gray-700 focus:ring-2 focus:ring-green-500 transition duration-150"
                                            name="difficulty"
                                            value={form.difficulty}
                                            onChange={(e) => setForm({...form, difficulty: e.target.value})}
                                        >
                                            <option value="">Any Difficulty</option>
                                            <option value="Easy">Easy</option>
                                            <option value="Medium">Medium</option>
                                            <option value="Hard">Hard</option>
                                        </select>
                                    </div>

                                    <div>
                                        <h2 className="text-sm mb-1 text-[#173017] font-semibold">
                                            Cuisine
                                        </h2>
                                        <select
                                            className="py-2.5 px-4 w-full rounded-lg border-gray-200 border-1  bg-[#F9FCF9]  focus:outline-none text-sm text-gray-700 focus:ring-2 focus:ring-green-500 transition duration-150"
                                            name="cuisine"
                                            value={form.cuisine}
                                            onChange={(e) => setForm({...form, cuisine: e.target.value})}
                                        >
                                            <option value="">Any Cuisine</option>
                                            <option value="Indian">Indian</option>
                                            <option value="Italian">Italian</option>
                                            <option value="Chinese">Chinese</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="py-5 px-3 flex flex-col gap-4">
                                    <div>
                                        <h2 className="text-sm mb-1 text-[#173017] font-semibold">
                                            Meal Type
                                        </h2>
                                        <select
                                            className="py-2.5 px-4 w-full rounded-lg border-gray-200 border-1  bg-[#F9FCF9]  focus:outline-none text-sm text-gray-700 focus:ring-2 focus:ring-green-500 transition duration-150"
                                            name="meal_type"
                                            value={form.meal_type}
                                            onChange={(e) => setForm({...form, meal_type: e.target.value})}
                                        >
                                            <option value="">Any Meal Type</option>
                                            <option value="Breakfast">Breakfast</option>
                                            <option value="Lunch">Lunch</option>
                                            <option value="Dinner">Dinner</option>
                                        </select>
                                    </div>

                                    <div>
                                        <h2 className="text-sm mb-1 text-[#173017] font-semibold">
                                            Servings
                                        </h2>
                                        <input
                                            type="number"
                                            min="1"
                                            defaultValue={1}
                                            placeholder="1"
                                            className="py-2.5 px-4 w-full rounded-lg border-gray-200 border-1  bg-[#F9FCF9]  focus:outline-none text-sm text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-green-500 transition duration-150"
                                            name="servings"
                                            value={form.servings}
                                            onChange={(e) => setForm({...form, servings:Number(e.target.value)})}
                                        />
                                    </div>
                                </div>

                                <div className="py-5 px-3 flex flex-col gap-4">
                                    <div>
                                        <h2 className="text-sm mb-1 text-[#173017] font-semibold">
                                            Vegetarian
                                        </h2>
                                        <div className="flex items-center gap-4 text-sm text-gray-700">
                                            <label className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="is_vegetarian"
                                                    className="text-green-600 focus:ring-green-500"

                                                    checked={form.is_vegetarian === false}
                                                    onChange={() => setForm({...form, is_vegetarian: false})}
                                                />
                                                <span>Non-Veg</span>
                                            </label>
                                            <label className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="is_vegetarian"

                                                    className="text-green-600 focus:ring-green-500"
                                                    checked={form.is_vegetarian === true}
                                                    onChange={() => setForm({...form, is_vegetarian: true})}
                                                />
                                                <span>Veg</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div>
                                        <h2 className="text-sm mb-1 text-[#173017] mt-6 font-semibold">
                                            Allergies
                                        </h2>
                                        <input
                                            type="text"
                                            placeholder="e.g., Peanuts, Gluten"
                                            className="py-2.5 px-4 w-full rounded-lg border-gray-200 border-1  bg-[#F9FCF9]  focus:outline-none text-sm text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-green-500 transition duration-150"
                                            name="allergies"
                                            value={form.allergies}
                                            onChange={(e) => setForm({...form, allergies: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="py-5 px-3 flex flex-col gap-4">
                                    <div>
                                        <h2 className="text-sm mb-1 text-[#173017] font-semibold">
                                            Cooking Time
                                        </h2>
                                        <select
                                            className="py-2.5 px-4 w-full rounded-lg border-gray-200 border-1  bg-[#F9FCF9]  focus:outline-none text-sm text-gray-700 focus:ring-2 focus:ring-green-500 transition duration-150"
                                            name="cooking_time"
                                            value={form.cooking_time}
                                            onChange={(e) => setForm({...form, cooking_time: e.target.value})}
                                        >
                                            <option value="">Any Time</option>
                                            <option value="under_10">Under 10 min</option>
                                            <option value="10_20">10–20 min</option>
                                            <option value="20_40">20–40 min</option>
                                            <option value="40_plus">40+ min</option>
                                        </select>
                                    </div>

                                    <div>
                                        <h2 className="text-sm mb-1 text-[#173017] font-semibold">
                                            Tags
                                        </h2>
                                        <input
                                            type="text"
                                            placeholder="e.g., Spicy, Quick, Healthy"
                                            className="py-2.5 px-4 w-full rounded-lg border-gray-200 border-1  bg-[#F9FCF9]  focus:outline-none text-sm text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-green-500 transition duration-150"
                                            name="tags"
                                            value={form.tags}
                                            onChange={(e) => setForm({...form, tags: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-center items-center">
                                    <button type={"submit"}
                                        className="py-3 px-2 inline-flex justify-center items-center gap-x-2 font-medium rounded-xl bg-[#53AC53] text-white w-60 hover:bg-green-700">
                                        Generate Recipe
                                    </button>
                                </div>
                            </div>
                        </form>


                        <div className=" grid grid-cols-[30%_70%] min-h-90 border-0 bg-white pt-4 pr-30 pl-30 pb-10">

                            {status === 1 && (
                                <div className="col-span-2 text-3xl text-center text-gray-300 pt-10">
                                    Let's make something yummy! Upload a photo or <br />
                                    Enter some ingredients above
                                </div>
                            )}

                            {status === 2 && (
                                <div className="col-span-2 text-3xl text-center text-gray-700 pt-10 animate-pulse">
                                    Building something yummy for you...
                                    {/* You could add a loading spinner here */}
                                </div>
                            )}

                            {status === 3 && result && (
                                <>
                                    <div className="flex items-center w-60 h-60 translate-y-5 rounded-md overflow-hidden">
                                        <img
                                            src={search}
                                            alt="result"
                                            className="h-full w-full object-cover"
                                        />
                                    </div>

                                    <div>
                                        <div className="font-bold text-4xl mb-4">{result?.title}</div>
                                        <div className="flex  flex-row  text-[#173017] font-semibold text-sm gap-5 mb-4">
                                            <div>preperation time :<span className="font-semibold text-gray-700"> {result?.prep_time}</span></div>
                                            <div>serving : <span className=" font-semibold text-gray-700">{result?.serving}</span></div>
                                        </div>

                                        <div className="mb-6">
                                            <h2 className="font-bold text-xl mb-2">Ingredients</h2>
                                            <ul className="list-disc list-inside space-y-1 columns-4 ">
                                                {result?.ingredients?.map((item, index) => (
                                                    <li key={index} className="font-semibold text-gray-700  text-sm break-inside-avoid " >
                                                        {item}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div>
                                            <h2 className="font-bold text-xl mb-2">Instructions</h2>
                                            <ol className=" list-decimal  pl-4 space-y-2">
                                                {result?.instructions?.map((item, index) => (
                                                    <li className="font-semibold text-gray-700  text-sm" key={index}>
                                                        {item}
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    </div>
                                </>
                            )}


                        </div>


                </div>

            </div>
            </div>
        </>
    );
}

export default App;