import { ListOrdered, Share2, Image, Trophy } from "lucide-react";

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
    <div className="min-h-screen bg-stone-50">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b-2 border-stone-950">
        <div className="container mx-auto px-4 md:px-8 max-w-6xl">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-orange-500 rounded-lg border-2 border-stone-950 shadow-hard-sm flex items-center justify-center">
                <ListOrdered className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading text-xl font-bold text-stone-950">Rankd</span>
            </div>
            <div className="flex items-center gap-3">
             
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <span className="category-badge mb-4">
                Now in beta
              </span>
              <h1 className="font-heading text-4xl md:text-6xl font-bold text-stone-950 leading-tight mb-6">
                Rank Anything <span className="text-orange-500">Your Way</span>
              </h1>
              <p className="text-lg text-stone-600 mb-8 max-w-lg">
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
      <section className="py-20 bg-white border-y-2 border-stone-950">
        <div className="container mx-auto px-4 md:px-8 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-stone-950 mb-4">
              Everything You Need to Rank
            </h2>
            <p className="text-stone-600 max-w-2xl mx-auto">
              Create ranked lists for anything you can imagine. Whether it’s your top 10 movies, best travel destinations, or favorite foods, Rankd makes it easy and fun to create, customize, and share your rankings with the world.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card-brutal p-6 hover:translate-y-[-4px] hover:shadow-hard-lg animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-12 h-12 bg-orange-100 rounded-lg border-2 border-stone-950 shadow-hard-sm flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="font-heading text-xl font-bold text-stone-950 mb-2">
                  {feature.title}
                </h3>
                <p className="text-stone-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-orange-500 border-y-2 border-stone-950">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl text-center">
          <h2 className="font-heading text-3xl md:text-5xl font-bold text-white mb-6">
            Ready to Start?
          </h2>
          <p className="text-orange-100 text-lg mb-8 max-w-2xl mx-auto">
            Join us today and start creating your own ranked lists.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-stone-950 text-stone-400">
        <div className="container mx-auto px-4 md:px-8 max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <ListOrdered className="w-4 h-4 text-white" />
              </div>
              <span className="font-heading text-lg font-bold text-white">Rankd</span>
            </div>
            <p className="text-sm">
              © {new Date().getFullYear()} Rankd. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;