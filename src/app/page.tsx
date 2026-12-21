import { ListOrdered, Share2, Image, Trophy } from "lucide-react";
import Link from "next/link";

const Landing = () => {
  const features = [
    {
      icon: ListOrdered,
      title: "Create Any List",
      description: "Easily create ranked lists for anything you can imagine."
    },
    {
      icon: Image,
      title: "Add Images",
      description: "Enhance your lists with images to make them more visually appealing."
    },
    {
      icon: Share2,
      title: "Share or Keep Private",
      description: "Easily share your lists with friends or keep them private."
    },
    {
      icon: Trophy,
      title: "Drag and Drop",
      description: "Easily reorder your lists with a simple drag-and-drop interface."
    }
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="pt-20 md:pt-32 pb-12 md:pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="animate-fade-in text-center lg:text-left">
              <span className="category-badge mb-4 inline-block">
                Now in beta
              </span>
              <h1 className="font-heading text-3xl md:text-4xl lg:text-6xl font-bold text-stone-950 leading-tight mb-4 md:mb-6">
                Rank Anything <span className="text-orange-500">Your Way</span>
              </h1>
              <p className="text-base md:text-lg text-stone-600 mb-6 md:mb-8 max-w-lg mx-auto lg:mx-0">
                Create beautiful ranked lists for your favorite things. Food, movies, places, games — you name it. Add images, drag to reorder, and share with friends.
              </p>
            </div>

            {/* Hero Illustration */}
            <div className="hidden lg:block animate-slide-up stagger-2">
              <div className="relative">
                <div className="card-brutal p-6 transform rotate-2">
                  <h3 className="font-heading text-lg font-bold mb-4">Best Pizza Places 🍕</h3>
                  <div className="space-y-3">
                    {['Joe\'s Pizza NYC', 'Pizzeria Bianco', 'Di Fara Pizza'].map((item, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-stone-50 rounded-lg border border-stone-200">
                        <span className="rank-badge bg-orange-400">{i + 1}</span>
                        <span className="font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-yellow-400 rounded-full border-2 border-stone-950 -z-10" />
                <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-violet-400 rounded-lg border-2 border-stone-950 -z-10 transform rotate-12" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-20 border-y-2 border-stone-950">
        <div className="container mx-auto px-4 md:px-8 max-w-6xl">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold text-stone-950 mb-4">
              Everything You Need to Rank
            </h2>
            <p className="text-stone-600 max-w-2xl mx-auto text-sm md:text-base">
              Create ranked lists for anything you can imagine. Whether it's your top 10 movies, best travel destinations, or favorite foods, Rankd makes it easy and fun to create, customize, and share your rankings with the world.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card-brutal p-4 md:p-6 hover:translate-y-[-4px] hover:shadow-hard-lg animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-10 h-10 md:w-12 md:h-12 bg-orange-100 rounded-lg border-2 border-stone-950 shadow-hard-sm flex items-center justify-center mb-3 md:mb-4">
                  <feature.icon className="w-5 h-5 md:w-6 md:h-6 text-orange-600" />
                </div>
                <h3 className="font-heading text-lg md:text-xl font-bold text-stone-950 mb-2">
                  {feature.title}
                </h3>
                <p className="text-stone-600 text-sm md:text-base">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Browse Lists Section */}
      <section className="py-12 md:py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold text-stone-950 mb-4">
              Discover Amazing Lists
            </h2>
            <p className="text-stone-600 max-w-2xl mx-auto text-sm md:text-base">
              Get inspired by what others have created. Browse public lists and find new favorites to explore.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
            {/* Sample Public Lists - these would be fetched from API in real implementation */}
            <div className="card-brutal p-4 md:p-6">
              <h3 className="font-heading text-base md:text-lg font-bold mb-2">Best Sci-Fi Movies 🚀</h3>
              <p className="text-stone-600 text-xs md:text-sm mb-3 md:mb-4">by SpaceExplorer</p>
              <div className="space-y-2">
                {['Blade Runner 2049', 'Dune', 'Interstellar'].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-5 h-5 md:w-6 md:h-6 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-xs md:text-sm">{item}</span>
                  </div>
                ))}
                <p className="text-xs text-stone-500 pt-2">+7 more items</p>
              </div>
            </div>

            <div className="card-brutal p-4 md:p-6">
              <h3 className="font-heading text-base md:text-lg font-bold mb-2">Top Travel Destinations 🌎</h3>
              <p className="text-stone-600 text-xs md:text-sm mb-3 md:mb-4">by Wanderlust</p>
              <div className="space-y-2">
                {['Tokyo, Japan', 'Iceland', 'New Zealand'].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-5 h-5 md:w-6 md:h-6 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-xs md:text-sm">{item}</span>
                  </div>
                ))}
                <p className="text-xs text-stone-500 pt-2">+12 more items</p>
              </div>
            </div>

            <div className="card-brutal p-4 md:p-6">
              <h3 className="font-heading text-base md:text-lg font-bold mb-2">Best Coffee Shops ☕</h3>
              <p className="text-stone-600 text-xs md:text-sm mb-3 md:mb-4">by CaffeineAddict</p>
              <div className="space-y-2">
                {['Blue Bottle', 'Intelligentsia', 'Stumptown'].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-5 h-5 md:w-6 md:h-6 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-xs md:text-sm">{item}</span>
                  </div>
                ))}
                <p className="text-xs text-stone-500 pt-2">+8 more items</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link 
              href="/browse"
              className="btn-brutal bg-stone-200 text-stone-950"
            >
              Browse All Lists
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 bg-orange-500 border-y-2 border-stone-950">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl text-center">
          <h2 className="font-heading text-2xl md:text-3xl lg:text-5xl font-bold text-white mb-4 md:mb-6">
            Ready to Start Ranking?
          </h2>
          <p className="text-orange-100 text-sm md:text-lg mb-6 md:mb-8 max-w-2xl mx-auto">
            Join us today and start creating your own ranked lists. Share your favorites with the world!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center">
            <Link 
              href="/create-list"
              className="btn-brutal bg-white text-orange-500 font-bold w-full sm:w-auto"
            >
              Create Your First List
            </Link>
            <Link 
              href="/browse"
              className="btn-brutal bg-orange-600 text-white w-full sm:w-auto"
            >
              Browse Lists
            </Link>
          </div>
        </div>
      </section>

    </>
  );
};

export default Landing;