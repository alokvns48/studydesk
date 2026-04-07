import { useApp } from '../context/AppContext';
import ProgressRing from './ProgressRing';

function HomeScreen() {
  const { courses, progress, setCurrentLecture, getCourseProgress } = useApp();

  const continueWatching = courses
    .map(course => {
      const lastWatched = progress.lastWatched[course.id];
      if (!lastWatched) return null;
      const lecture = course.lectures.find(l => l.id === lastWatched.lectureId) ||
                     course.sections.flatMap(s => s.lectures).find(l => l.id === lastWatched.lectureId);
      if (!lecture) return null;
      return { course, lecture, timestamp: lastWatched.timestamp };
    })
    .filter(Boolean);

  const recentlyWatched = Object.entries(progress.watchedLectures)
    .slice(-5)
    .map(([lectureId]) => {
      for (const course of courses) {
        const lecture = course.lectures.find(l => l.id === lectureId) ||
                       course.sections.flatMap(s => s.lectures).find(l => l.id === lectureId);
        if (lecture) return { course, lecture };
      }
      return null;
    })
    .filter(Boolean);

  if (courses.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">📚</div>
          <h2 className="text-2xl font-semibold mb-3">Welcome to StudyDesk</h2>
          <p className="text-gray-400 mb-6">
            Get started by configuring your courses directory in Settings.
          </p>
          <p className="text-sm text-gray-500">
            Set the COURSES_DIR environment variable to point to your video courses folder.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Continue Watching */}
        {continueWatching.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Continue Watching</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {continueWatching.map(({ course, lecture }) => (
                <button
                  key={lecture.id}
                  onClick={() => setCurrentLecture(course, lecture)}
                  className="bg-dark-surface border border-dark-border rounded-xl p-4 text-left hover:border-accent-purple/50 transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-accent-purple/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-accent-purple" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate group-hover:text-accent-purple transition-colors">
                        {lecture.name}
                      </h3>
                      <p className="text-xs text-gray-400 truncate mt-1">{course.name}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="h-1 bg-dark-bg rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent-purple rounded-full"
                        style={{ width: `${getCourseProgress(course)}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{getCourseProgress(course)}% complete</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* All Courses */}
        <section>
          <h2 className="text-lg font-semibold mb-4">All Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map(course => {
              const progressPercent = getCourseProgress(course);
              const totalLectures = course.lectures.length + course.sections.reduce((acc, s) => acc + s.lectures.length, 0);
              const watchedCount = course.lectures.filter(l => progress.watchedLectures[l.id]).length +
                                 course.sections.reduce((acc, s) => acc + s.lectures.filter(l => progress.watchedLectures[l.id]).length, 0);

              return (
                <button
                  key={course.id}
                  onClick={() => course.lectures.length > 0 && setCurrentLecture(course, course.lectures[0])}
                  className="bg-dark-surface border border-dark-border rounded-xl p-4 text-left hover:border-accent-purple/50 transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <ProgressRing progress={progressPercent} size={48} strokeWidth={3} />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate group-hover:text-accent-purple transition-colors">
                        {course.name}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">
                        {watchedCount} / {totalLectures} lectures
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recently Watched */}
        {recentlyWatched.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Recently Watched</h2>
            <div className="space-y-2">
              {recentlyWatched.map(({ course, lecture }) => (
                <button
                  key={lecture.id}
                  onClick={() => setCurrentLecture(course, lecture)}
                  className="w-full flex items-center gap-3 p-3 bg-dark-surface border border-dark-border rounded-lg hover:border-accent-purple/50 transition-all text-left"
                >
                  <span className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs">
                    ✓
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{lecture.name}</div>
                    <div className="text-xs text-gray-400 truncate">{course.name}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default HomeScreen;
