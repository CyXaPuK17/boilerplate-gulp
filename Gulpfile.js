import gulp from 'gulp';
import sourcemaps from 'gulp-sourcemaps';
import sass from 'gulp-dart-sass';
import autoPrefixer from 'gulp-autoprefixer';
import cleanCSS from 'gulp-clean-css';
import stylelint from 'gulp-stylelint';
import concat from 'gulp-concat';
import eslint from 'gulp-eslint';
import uglify from 'gulp-uglify';
import babel from 'gulp-babel';
import htmlmin from 'gulp-htmlmin';
import {deleteAsync} from 'del';
import bs from 'browser-sync';
import gulpIf from 'gulp-if';

const browserSync = bs.create();

const paths = {
  src: {
    scss: './assets/scss/**/*.scss',
    js: './assets/js/**/*.js',
    html: './index.html'
  },
  dest: {
    css: './build/css',
    js: './build/js',
    root: './build'
  }
};

let isProd = false;

const clean = () => deleteAsync(['build']);

const html = () =>
  gulp.src(paths.src.html)
    .pipe(gulpIf(isProd, htmlmin({removeComments: true, collapseWhitespace: true})))
    .pipe(gulp.dest(paths.dest.root))
    .pipe(browserSync.stream());

const styles = () =>
  gulp.src(paths.src.scss)
    .pipe(stylelint({reporters: [{formatter: 'string', console: true}]}))
    .pipe(gulpIf(!isProd, sourcemaps.init()))
    .pipe(sass().on('error', sass.logError))
    .pipe(autoPrefixer({cascade: false}))
    .pipe(gulpIf(isProd, cleanCSS({compatibility: 'ie8'})))
    .pipe(concat('style.css'))
    .pipe(gulpIf(!isProd, sourcemaps.write('.')))
    .pipe(gulp.dest(paths.dest.css))
    .pipe(browserSync.stream());

const scripts = () =>
  gulp.src(paths.src.js)
    .pipe(eslint())
    .pipe(eslint.format())
    .pipe(gulpIf(!isProd, sourcemaps.init()))
    .pipe(babel({presets: ['@babel/preset-env']}))
    .pipe(concat('main.js'))
    .pipe(gulpIf(isProd, uglify()))
    .pipe(gulpIf(!isProd, sourcemaps.write('.')))
    .pipe(gulp.dest(paths.dest.js))
    .pipe(browserSync.stream());

const server = () => {
  browserSync.init({
    server: {
      baseDir: paths.dest.root
    },
    notify: false
  });
};

const watcher = () => {
  gulp.watch(paths.src.html, html);
  gulp.watch(paths.src.scss, styles);
  gulp.watch(paths.src.js, scripts);
};

const toProd = (done) => {
  isProd = true;
  done();
};

export default gulp.series(
  clean,
  gulp.parallel(html, styles, scripts),
  gulp.parallel(watcher, server)
);

export const build = gulp.series(
  toProd,
  clean,
  gulp.parallel(html, styles, scripts)
);
