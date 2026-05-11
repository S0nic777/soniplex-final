const fs = require('fs');
const path = require('path');

const filesToFix = [
  'src/app/(dashboard)/home/page.tsx',
  'src/app/(dashboard)/movies/page.tsx',
  'src/app/(dashboard)/shows/page.tsx',
  'src/app/(dashboard)/search/page.tsx'
];

filesToFix.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');

    // Add import if missing
    if (!content.includes('import MediaCard')) {
      content = content.replace(
        "import MediaGrid",
        "import MediaGrid from '@/components/media/MediaGrid';\nimport MediaCard from '@/components/media/MediaCard';"
      );
      // clean up any duplicate imports caused by the replace if MediaGrid was imported differently
      content = content.replace(/import MediaGrid from '@\/components\/media\/MediaGrid';\nimport MediaGrid from '@\/components\/media\/MediaGrid';/, "import MediaGrid from '@/components/media/MediaGrid';");
    }

    // Fix usage
    content = content.replace(/<MediaGrid items=\{recentlyAdded \|\| \[\]\} \/>/g, `<MediaGrid>\n            {(recentlyAdded || []).map((item) => (\n              <MediaCard key={item.Id} item={item} />\n            ))}\n          </MediaGrid>`);
    content = content.replace(/<MediaGrid items=\{filteredMovies\} \/>/g, `<MediaGrid>\n            {filteredMovies.map((item) => (\n              <MediaCard key={item.Id} item={item} />\n            ))}\n          </MediaGrid>`);
    content = content.replace(/<MediaGrid items=\{filteredShows\} \/>/g, `<MediaGrid>\n            {filteredShows.map((item) => (\n              <MediaCard key={item.Id} item={item} />\n            ))}\n          </MediaGrid>`);
    content = content.replace(/<MediaGrid items=\{libraryResults\} \/>/g, `<MediaGrid>\n                {libraryResults.map((item) => (\n                  <MediaCard key={item.Id} item={item} />\n                ))}\n              </MediaGrid>`);

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
});
