import React from 'react';

export default function PopularCities() {
    const cities = [
        {
            id: 1,
            name: "Bugesera",
            image: "https://cdn4.premiumread.com/?url=https://newtimes.co.rw/uploads/imported_images/files/main/articles/2014/07/16/1405535962bugesera-airport-sketch.jpg&w=400&q=100&f=jpg"
        },
        {
            id: 2,
            name: "Kigali City",
            image: "https://www.kigalicity.gov.rw/fileadmin/user_upload/Kigali_city/Background_Images/rondpoint.jpg"
        },
        {
            id: 3,
            name: "Ruyenzi",
            image: "https://www.kigalinziza.com/pictures/city/62.jpeg"
        },
        {
            id: 4,
            name: "Nyagatare",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsk_eypZnRMo69wnj879mM-Y_q08Xg2q_Xcw&s"
        },
        // Rwamagana was in image but user asked for Nyagatare, so using requested list but matching image style
    ];

    return (
        <section className="py-12 bg-slate-50/50">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                <div className="flex items-center justify-center mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                        Most Popular <span className="text-blue-600">Cities</span>
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {cities.map((city) => (
                        <div
                            key={city.id}
                            className="group relative h-48 rounded-lg overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all duration-300"
                        >
                            {/* Overlay for better text visibility */}
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors z-10" />

                            <img
                                src={city.image}
                                alt={city.name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />

                            <div className="absolute inset-0 flex items-center justify-center z-20">
                                <h3 className="text-white font-bold text-xl md:text-2xl tracking-wide text-center px-2
                                            drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                                    {city.name}
                                </h3>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
